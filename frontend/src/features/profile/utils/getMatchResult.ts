import { GameResult, type GameHistoryItem } from '@/types/api';

export type MatchResultLabel =
    | 'Victory'
    | 'Defeat'
    | 'Draw'
    | 'Unknown'
    | 'In Progress';

export function getMatchResult(
    match: GameHistoryItem,
    profileUserId: string
): MatchResultLabel {
    if (!match.finishedAt) {
        return 'In Progress';
    }

    if (match.result === GameResult.Draw) {
        return 'Draw';
    }

    if (!match.winnerUserId) {
        return 'Unknown';
    }

    return match.winnerUserId === profileUserId
        ? 'Victory'
        : 'Defeat';
}