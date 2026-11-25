import { skipToken, useQuery } from '@tanstack/react-query';

import { GameStatus,type GameDetails,type Guid } from '@/types/api';

import type { GameEndedEvent } from '@/types/realtime';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';

interface RatingChangeDisplayProps {
    game: GameDetails;
    playerId: Guid;
    isWinner?: boolean;
}

export function RatingChangeDisplay({
    game,
    playerId,
    isWinner = false,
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
            !game.isCasual &&
            game.status === GameStatus.Finished &&
            Boolean(game.finishedAt) &&
            !confirmedLiveRating,

        staleTime: 60_000,
    });


    if (game.isCasual) {
        return (
            <p className="ink-result__rating-unavailable">
                Casual Match · No rating changes
            </p>
        );
    }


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
            <p className="ink-result__rating-unavailable">
                {historyQuery.isFetching
                    ? 'Loading rating change...'
                    : 'Verified rating change unavailable.'}
            </p>
        );
    }



    const change = newRating - oldRating;

    const changeKind =
        change > 0
            ? 'positive'
            : change < 0
                ? 'negative'
                : 'neutral';

    return (
        <div
            className="ink-result__rating"
            data-winner={isWinner}
        >


            <p
                className="ink-result__rating-value"
                data-change={changeKind}
                aria-label={`Rating change ${change}`}
            >
                {change > 0 ? '+' : ''}
                {change}
            </p>

            <p className="ink-result__rating-detail">
                {oldRating} → {newRating}
            </p>


        </div>
    );
}