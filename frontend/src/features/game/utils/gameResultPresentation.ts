import { GameResult, GameStatus, type GameDetails, type Guid } from "@/types/api";

export type ResultKind =
    | 'victory'
    | 'defeat'
    | 'draw'
    | 'spectator';

export interface GameResultPresentation {
    kind: ResultKind;
    title: string;
    description: string;
    decoration: string;
    isForfeit: boolean;
}

const decorations = {
    victory: '/assets/game-results/victory-decoration.webp',
    defeat: '/assets/game-results/defeat-decoration.webp',
    draw: '/assets/game-results/draw-decoration.webp',
};

export function getGameResultPresentation(
    game: GameDetails,
    viewerUserId?: Guid
): GameResultPresentation {
    if (
        game.status !== GameStatus.Finished ||
        game.result === null
    ) {
        throw new Error('Cannot display the result of an active game.');
    }

    const isForfeit = game.result === GameResult.Forfeit;

    if (game.result === GameResult.Draw) {
        return {
            kind: 'draw',
            title: 'Draw!',
            description: 'The match ended in a draw.',
            decoration: decorations.draw,
            isForfeit: false,
        };
    }

    const isPlayer =
        viewerUserId === game.blackPlayerId ||
        viewerUserId === game.whitePlayerId;

    if (!isPlayer) {
        return {
            kind: 'spectator',
            title: 'Match Complete',
            description: isForfeit
                ? 'The match ended by forfeit.'
                : 'A winner has been decided.',
            decoration: decorations.draw,
            isForfeit,
        };
    }

    const hasWon =
        game.winnerUserId === viewerUserId;

    if (hasWon) {
        return {
            kind: 'victory',
            title: 'Victory!',
            description: isForfeit
                ? 'You won because your opponent forfeited.'
                : 'Congratulations! You won the match.',
            decoration: decorations.victory,
            isForfeit,
        };
    }

    return {
        kind: 'defeat',
        title: 'Defeat',
        description: isForfeit
            ? 'You forfeited the match.'
            : 'Your opponent won this match.',
        decoration: decorations.defeat,
        isForfeit,
    };
}