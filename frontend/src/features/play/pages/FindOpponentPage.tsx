import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle, Play } from 'lucide-react';
import type { MatchmakingSnapshot } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useCurrentRoom } from '@/features/lobby/hooks/useCurrentRoom';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';
import { matchmakingApi } from '../api/matchmakingApi';
import { PlayShell } from '../components/PlayShell';
import { RecentOnlineMatches } from '../components/RecentOnlineMatches';

export function FindOpponentPage() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user } = useAuth();
    const currentRoom = useCurrentRoom();
    const navigatingToGame = useRef(false);

    // search survives browser refreshes.

    const statusQuery = useQuery({
        queryKey: queryKeys.matchmaking.status,

        queryFn: ({ signal }) =>
            matchmakingApi.getStatus(signal),

        staleTime: 0,
        refetchOnMount: 'always',
        refetchOnWindowFocus: true,
        retry: 1,
        // continue checking 
        refetchIntervalInBackground: true,

        refetchInterval: (query) =>
            query.state.data?.status === 'searching'
                ? 2500
                : false,
    });

    const startSearch = useMutation({
        mutationFn: () => matchmakingApi.startSearch(),
        onSuccess: (snapshot: MatchmakingSnapshot) => {
            queryClient.setQueryData(queryKeys.matchmaking.status, snapshot);
        },
    });

    const cancelSearch = useMutation({
        mutationFn: () => matchmakingApi.cancelSearch(),
        onSuccess: (snapshot: MatchmakingSnapshot) => {
            queryClient.setQueryData(queryKeys.matchmaking.status, snapshot);
        },
    });


    const snapshot = statusQuery.data;
    const isSearching = snapshot?.status === 'searching';

    const isMatched = snapshot?.status === 'matched';

    const isBusy =
        startSearch.isPending ||
        cancelSearch.isPending;

    const isInRoom = currentRoom.profile?.isInRoom ?? false;

    const currentRoomId = currentRoom.profile?.currentRoomId;

    const currentGameId =
        currentRoom.profile &&
        'currentGameId' in currentRoom.profile &&
        typeof currentRoom.profile.currentGameId === 'string'
            ? currentRoom.profile.currentGameId
            : null;

    const activityLoaded = currentRoom.profileQuery.isSuccess;

    const canStart =
        statusQuery.isSuccess &&
        activityLoaded &&
        !isInRoom &&
        !isSearching &&
        !isMatched &&
        !isBusy;

    const matchedGameId = isMatched ? snapshot?.gameId : null;


    useEffect(() => {
        if (!matchedGameId || navigatingToGame.current) return;
        navigatingToGame.current = true;

        queryClient.removeQueries({ queryKey: queryKeys.matchmaking.status, exact: true });
        void queryClient.invalidateQueries({ queryKey: queryKeys.rooms.all });
        if (user) {
            void queryClient.invalidateQueries({
                queryKey: queryKeys.players.profile(user.id),
            });
        }
        navigate(`/games/${matchedGameId}`, { replace: true });
    }, [matchedGameId, navigate, queryClient, user]);

    const searchError = startSearch.error ?? cancelSearch.error ?? statusQuery.error;

    return (
        <PlayShell mode="online">
            <div className="ink-play__online-page">
                <section className="ink-quick" aria-labelledby="quick-match-title">
                    <div className="ink-quick__frame" aria-hidden="true" />
                    <span className="ink-quick__corner ink-quick__corner--tl" aria-hidden="true" />
                    <span className="ink-quick__corner ink-quick__corner--tr" aria-hidden="true" />
                    <span className="ink-quick__corner ink-quick__corner--bl" aria-hidden="true" />
                    <span className="ink-quick__corner ink-quick__corner--br" aria-hidden="true" />

                    <h2 className="ink-quick__title" id="quick-match-title">Quick Match</h2>

                    <div className="ink-quick__artwork" aria-hidden="true">
                        <img
                            src="/assets/ink/decorations/quick-match-illustration.webp"
                            alt=""
                            draggable={false}
                        />
                        {isSearching && (
                            <LoaderCircle className="ink-quick__spinner" size={26} />
                        )}
                    </div>

                    <div className="ink-quick__status" aria-live="polite">
                        <h3>
                            {isMatched ? 'Opponent found!'
                                : isSearching ? 'Searching for an opponent...'
                                    : 'Ready to find an opponent?'}
                        </h3>

                            <p>
                                {isMatched
                                    ? 'Both players are joining the same game...'
                                    : isSearching
                                        ? 'Waiting for another player to start searching.'
                                        : ''}
                            </p>

                    </div>

                    {searchError && (
                        <p className="ink-quick__error" role="alert">
                            {toApiError(searchError).message}
                        </p>
                    )}
                    {currentRoom.profileQuery.isError && (
                        <p className="ink-quick__error" role="alert">
                            {toApiError(currentRoom.profileQuery.error).message}
                        </p>
                    )}

                    {isInRoom && !isSearching && (
                        <div className="ink-quick__room-warning">
                            <p>You are already in a multiplayer room. Leave it before searching for a new opponent.</p>
                            <Link
                                to={currentGameId
                                    ? `/games/${currentGameId}`
                                    : currentRoomId
                                        ? `/rooms/${currentRoomId}`
                                        : '/lobby'}
                            >
                                Return to Current Room
                            </Link>
                        </div>
                    )}

                    <div className="ink-quick__actions">
                        <button
                            type="button"
                            className="ink-play__lacquer-button ink-play__lacquer-button--search"
                            disabled={!canStart}
                            onClick={() => {
                                if (canStart) startSearch.mutate();
                            }}
                        >
                            <Play size={21} aria-hidden="true" />
                            {startSearch.isPending ? 'Starting...'
                                : isSearching ? 'Searching...'
                                    : 'Start Search'}
                        </button>
                        <button
                            type="button"
                            className="ink-quick__cancel"
                            disabled={!isSearching || isBusy}
                            onClick={() => {
                                if (isSearching && !isBusy) cancelSearch.mutate();
                            }}
                        >
                            {cancelSearch.isPending ? 'Cancelling...' : 'Cancel'}
                        </button>
                    </div>
                    {isSearching && (
                        <p className="ink-quick__hint" role="status">
                        </p>
                    )}
                </section>

                <RecentOnlineMatches />
            </div>
        </PlayShell>
    );
}
