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
        } else if (game.result === GameResult.Forfeit) {
            message = 'Game Finished by Forfeit';
        } else if (game.result === GameResult.BlackWin) {
            message = 'Black Wins';
        } else if (game.result === GameResult.WhiteWin) {
            message = 'White Wins';
        }

        return (
            <div className="rounded-xl border border-amber-400/50 bg-amber-400/10 px-4 py-3 text-center font-bold text-amber-200">
                {message}
            </div>
        );
    }

    const blackTurn = game.currentTurnUserId === game.blackPlayerId;

    return (
        <div
            aria-live="polite"
            className="
                flex items-center justify-center gap-3
                rounded-xl border border-cyan-400/60
                bg-cyan-400/10 px-4 py-3
                font-bold text-cyan-200
                shadow-[0_0_16px_rgba(0,220,245,0.15)]
            "
        >
            <span
                className={`
                    h-5 w-5 rounded-full border
                    ${
                        blackTurn
                            ? 'border-slate-500 bg-black'
                            : 'border-slate-300 bg-white'
                    }
                `}
            />

            {blackTurn ? "Black's Turn" : "White's Turn"}

            {isMyTurn && (
                <span className="text-sm text-emerald-300">
                    — Your Move
                </span>
            )}
        </div>
    );
}