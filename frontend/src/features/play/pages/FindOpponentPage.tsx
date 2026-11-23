import { useEffect, useRef } from 'react';

import { Link, useNavigate } from 'react-router';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { Play, LoaderCircle } from 'lucide-react';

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

    const statusQuery = useQuery({
        queryKey: queryKeys.matchmaking.status,

        queryFn: ({ signal }) =>
            matchmakingApi.getStatus(signal),

        staleTime: 0,

        refetchOnMount: 'always',
        refetchOnWindowFocus: true,

        retry: 1,

        refetchInterval: (query) =>
            query.state.data?.status === 'searching'
                ? 2500
                : false,
    });

    const startSearch = useMutation({
        mutationFn: () =>
            matchmakingApi.startSearch(),

        onSuccess: (snapshot: MatchmakingSnapshot) => {
            queryClient.setQueryData(
                queryKeys.matchmaking.status,
                snapshot
            );
        },
    });

    const cancelSearch = useMutation({
        mutationFn: () =>
            matchmakingApi.cancelSearch(),

        onSuccess: (snapshot: MatchmakingSnapshot) => {
            queryClient.setQueryData(
                queryKeys.matchmaking.status,
                snapshot
            );
        },
    });

    const snapshot = statusQuery.data;

    const isSearching =
        snapshot?.status === 'searching';

    const isMatched =
        snapshot?.status === 'matched';

    const isBusy =
        startSearch.isPending ||
        cancelSearch.isPending;

    const isInRoom =
        currentRoom.profile?.isInRoom ?? false;

    const currentRoomId =
        currentRoom.profile?.currentRoomId;

    const currentGameId =
        currentRoom.profile?.currentGameId;

    const activityLoaded =
        currentRoom.profileQuery.isSuccess;

    const canStart =
        statusQuery.isSuccess &&
        activityLoaded &&
        !isInRoom &&
        !isSearching &&
        !isMatched &&
        !isBusy;

    const matchedGameId =
        isMatched ? snapshot?.gameId : null;

    useEffect(() => {
        if (
            !matchedGameId ||
            navigatingToGame.current
        ) {
            return;
        }

        navigatingToGame.current = true;

        queryClient.removeQueries({
            queryKey: queryKeys.matchmaking.status,
            exact: true,
        });

        void queryClient.invalidateQueries({
            queryKey: queryKeys.rooms.all,
        });

        if (user) {
            void queryClient.invalidateQueries({
                queryKey: queryKeys.players.profile(
                    user.id
                ),
            });
        }

        navigate(`/games/${matchedGameId}`, {
            replace: true,
        });
    }, [
        matchedGameId,
        navigate,
        queryClient,
        user,
    ]);

    const searchError =
        startSearch.error ??
        cancelSearch.error ??
        statusQuery.error;

    function handleStartSearch(): void {
        if (!canStart) {
            return;
        }

        startSearch.mutate();
    }

    function handleCancelSearch(): void {
        if (!isSearching || isBusy) {
            return;
        }

        cancelSearch.mutate();
    }

    return (
        <PlayShell mode="online">
            <div className="space-y-9">
                <section
                    aria-labelledby="quick-match-title"

                    className="
                        relative mx-auto max-w-4xl
                        overflow-hidden rounded-2xl
                        border-2 border-[#d7ac80]
                        bg-gradient-to-b
                        from-[#fffaf2]/95
                        via-[#f8efe3]/90
                        to-[#f4e6d5]/90
                        px-5 py-8
                        shadow-[0_10px_30px_rgba(98,64,41,0.10)]
                        sm:px-10
                    "

                >
                    {/* Decorative background */}
                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            inset-3 rounded-xl
                            border border-[#dec29f]
                        "
                    />

                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            -left-14 top-3 h-44 w-44
                            rounded-full border-[22px]
                            border-[#8da48b]/15
                        "
                    />

                    <div
                        aria-hidden="true"
                        className="
                            pointer-events-none absolute
                            -right-20 bottom-0
                            h-56 w-56 rounded-full
                            border-[25px]
                            border-[#a37d57]/10
                        "
                    />

                    <div className="relative text-center">

                        <h2
                            id="quick-match-title"
                            className="
                                relative mx-auto flex
                                h-20 w-full max-w-[370px]
                                items-center justify-center
                                bg-center bg-contain bg-no-repeat
                                font-serif text-2xl
                                font-bold text-white
                                sm:text-3xl
                            "
                            style={{
                                backgroundImage:
                                    "url('/assets/ink/decorations/quick-match-brush-title.webp')",
                            }}
                        >
                            Quick Match
                        </h2>

                        {/* matchmaking illustration */}
                        <div
                            aria-hidden="true"
                            aria-busy={isSearching}
                            className="
                                relative mx-auto mt-3
                                h-64 w-full max-w-[800px]
                                sm:h-80
                            "
                        >
                            <img
                                src="/assets/ink/decorations/quick-match-illustration.webp"
                                alt=""
                                draggable={false}
                                className="
                                    h-full w-full
                                    object-contain
                                "
                            />

                            {/* Animate only the search indicator */}
                            {isSearching && (
                                <div
                                    className="
                                        absolute bottom-3 left-1/2
                                        flex -translate-x-1/2
                                        items-center justify-center
                                        rounded-full
                                        bg-[#faf5ec]/80
                                        p-2 shadow-sm
                                    "
                                >
                                    <LoaderCircle
                                        size={26}
                                        className="
                                            animate-spin text-[#a67245]
                                        "
                                    />
                                </div>
                            )}
                        </div>


                        <div aria-live="polite">
                            <h3
                                className="
                                    font-serif text-2xl
                                    font-bold text-[#26312e]
                                    sm:text-3xl
                                "
                            >
                                {isMatched
                                    ? 'Opponent found!'
                                    : isSearching
                                        ? 'Searching for an opponent...'
                                        : 'Ready to find an opponent?'}
                            </h3>

                            <p
                                className="
                                    mt-3 text-sm
                                    italic text-[#665b4f]
                                "
                            >
                                {isMatched
                                    ? 'Preparing your game...'
                                    : isSearching
                                        ? 'Another player will join automatically when found.'
                                        : ''}
                            </p>

                        </div>

                        {searchError && (
                            <p
                                role="alert"
                                className="
                                    mx-auto mt-5 max-w-md
                                    rounded-lg border
                                    border-red-300 bg-red-50
                                    p-3 text-sm text-red-800
                                "
                            >
                                {toApiError(searchError).message}
                            </p>
                        )}

                        {currentRoom.profileQuery.isError && (
                            <p
                                role="alert"
                                className="
                                    mx-auto mt-4
                                    text-sm text-red-800
                                "
                            >
                                {toApiError(
                                    currentRoom.profileQuery.error
                                ).message}
                            </p>
                        )}

                        {isInRoom && !isSearching && (
                            <div
                                className="
                                    mx-auto mt-5 max-w-md
                                    rounded-lg
                                    border border-[#d2b287]
                                    bg-white/65 p-4
                                "
                            >
                                <p className="text-sm text-[#665b4f]">
                                    You are already in a multiplayer room.
                                    Leave that room before starting
                                    a new Quick Match.
                                </p>

                                <Link
                                    to={
                                        currentGameId
                                            ? `/games/${currentGameId}`
                                            : currentRoomId
                                                ? `/rooms/${currentRoomId}`
                                                : '/lobby'
                                    }
                                    className="
                                        mt-2 inline-block
                                        font-bold text-[#9f3024]
                                        underline
                                    "
                                >
                                    Return to Current Room
                                </Link>
                            </div>
                        )}

                        <div
                            className="
                                mt-8 flex flex-wrap
                                items-center justify-center
                                gap-4
                            "
                        >
                            <button
                                type="button"
                                disabled={!canStart}
                                onClick={handleStartSearch}
                                className="
                                    inline-flex min-h-[88px]
                                    min-w-[280px] items-center
                                    justify-center gap-3
                                    border-0 bg-center
                                    bg-contain bg-no-repeat
                                    px-9 py-5
                                    font-serif text-xl
                                    font-bold text-white
                                    transition-transform
                                    hover:-translate-y-0.5
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                                style={{
                                    backgroundImage:
                                        "url('/assets/ink/ai/start-match.webp')",
                                }}
                            >
                                <Play size={22} />

                                {startSearch.isPending
                                    ? 'Starting...'
                                    : isSearching
                                        ? 'Searching...'
                                        : 'Start Search'}
                            </button>

                            <button
                                type="button"
                                disabled={!isSearching || isBusy}
                                onClick={handleCancelSearch}
                                className="
                                    inline-flex min-h-14
                                    min-w-36 items-center
                                    justify-center
                                    rounded-xl border-2
                                    border-[#c29c75]
                                    bg-[#fffaf3]
                                    px-7 py-3
                                    font-serif text-lg
                                    font-bold text-[#2d302a]
                                    transition-colors
                                    hover:bg-[#eee1d1]
                                    disabled:cursor-not-allowed
                                    disabled:opacity-50
                                "
                            >
                                {cancelSearch.isPending
                                    ? 'Cancelling...'
                                    : 'Cancel'}
                            </button>
                        </div>

                        {isSearching && (
                            <p
                                role="status"
                                className="
                                    mt-6 text-xs
                                    text-[#7e6a55]
                                "
                            >
                                Search is active. Use Cancel before
                                leaving this page to stop looking
                                for an opponent.
                            </p>
                        )}
                    </div>
                </section>

                <RecentOnlineMatches />
            </div>
        </PlayShell>
    );
}
