import { skipToken, useQuery } from '@tanstack/react-query';

import { Star } from 'lucide-react';

import { GameStatus,type GameDetails,type Guid } from '@/types/api';

import type { GameEndedEvent } from '@/types/realtime';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';

interface RatingChangeDisplayProps {
    game: GameDetails;
    playerId: Guid;
}

export function RatingChangeDisplay({
    game,
    playerId,
}: RatingChangeDisplayProps) {
    const liveResultQuery = useQuery<GameEndedEvent>({
        queryKey: queryKeys.games.result(game.gameId),
        queryFn: skipToken,
    });

    const liveResult = liveResultQuery.data;

    const isBlack = playerId === game.blackPlayerId;
    const isWhite = playerId === game.whitePlayerId;

    const liveRating =
        liveResult?.gameId === game.gameId
            ? isBlack
                ? liveResult.blackPlayer
                : isWhite
                    ? liveResult.whitePlayer
                    : null
            : null;

    const confirmedLiveRating =
        liveRating?.userId === playerId
            ? liveRating
            : null;

    // Stored rating histories are the fallback after refresh.
    const historyQuery = useQuery({
        queryKey: queryKeys.players.ratingHistoryForGame(
            playerId,
            game.gameId
        ),

        queryFn: ({ signal }) => {
            if (!game.finishedAt) {
                throw new Error('Game has not finished.');
            }

            const to = new Date(
                new Date(game.finishedAt).getTime() + 60_000
            ).toISOString();

            return playersApi.getRatingHistory(
                playerId,
                {
                    from: game.startedAt,
                    to,
                    take: 100,
                },
                signal
            );
        },

        enabled:
            game.status === GameStatus.Finished &&
            Boolean(game.finishedAt) &&
            !confirmedLiveRating,

        staleTime: 60_000,
    });

    const storedRating = historyQuery.data?.find(
        (point) => point.gameId === game.gameId
    );

    const oldRating =
        confirmedLiveRating?.oldRating ??
        storedRating?.oldRating;

    const newRating =
        confirmedLiveRating?.newRating ??
        storedRating?.newRating;

    if (
        oldRating === undefined ||
        newRating === undefined
    ) {
        return (
            <p className="text-xs text-slate-400">
                {historyQuery.isFetching
                    ? 'Loading rating change...'
                    : 'Verified rating change unavailable.'}
            </p>
        );
    }

    const change = newRating - oldRating;

    const changeColor =
        change > 0
            ? 'text-emerald-300'
            : change < 0
                ? 'text-rose-300'
                : 'text-slate-200';

    return (
        <div
            className="
                rounded-xl border border-purple-400/30
                bg-purple-500/10 p-3
            "
        >
            <div className="flex items-center gap-2">
                <Star
                    size={17}
                    className="text-purple-300"
                />

                <span className="text-xs text-slate-300">
                    Rating Change
                </span>
            </div>

            <p
                className={`mt-2 text-xl font-bold ${changeColor}`}
                aria-label={`Rating change ${change}`}
            >
                {change > 0 ? '+' : ''}
                {change}
            </p>

            <p className="mt-1 text-xs text-slate-300">
                {oldRating} → {newRating}
            </p>
        </div>
    );
}