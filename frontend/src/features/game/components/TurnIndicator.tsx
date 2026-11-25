import { GameResult, GameStatus, type GameDetails } from '@/types/api';

interface TurnIndicatorProps {
    game: GameDetails;
    isMyTurn: boolean;
}

export function TurnIndicator({
    game,
    isMyTurn,
}: TurnIndicatorProps) {
    if (game.status === GameStatus.Finished) {
        let message = 'Game Finished';

        if (game.result === GameResult.Draw) {
            message = 'Draw';
        } else if (
            game.result === GameResult.Forfeit
        ) {
            message = 'Game Finished by Forfeit';
        } else if (
            game.result === GameResult.BlackWin
        ) {
            message = 'Black Wins';
        } else if (
            game.result === GameResult.WhiteWin
        ) {
            message = 'White Wins';
        }

        return (
            <p
                className="
                    ink-game__turn-indicator
                    ink-game__turn-indicator--finished
                "
                aria-live="polite"
            >
                {message}
            </p>
        );
    }

    const blackTurn =
        game.currentTurnUserId ===
        game.blackPlayerId;

    return (
        <div
            className="ink-game__turn-indicator"
            aria-live="polite"
        >
            <span
                className="ink-game__stone ink-game__stone--small"
                data-color={
                    blackTurn ? 'black' : 'white'
                }
                aria-hidden="true"
            />

            <span>
                {blackTurn
                    ? "Black's Turn"
                    : "White's Turn"}
            </span>

            {isMyTurn && (
                <span className="ink-game__turn-emphasis">
                    — Your Move
                </span>
            )}
        </div>
    );
}