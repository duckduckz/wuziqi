import {
    Bot,
    CheckCircle2,
    LoaderCircle,
} from 'lucide-react';

import {
    AiMatchResult,
    GameStatus,
    type AiMatch,
} from '@/types/api';

interface AiGameStatusProps {
    match: AiMatch;
    isThinking: boolean;
}

export function AiGameStatus({
    match,
    isThinking,
}: AiGameStatusProps) {
    if (match.status === GameStatus.Finished) {
        let message = 'Match complete';

        switch (match.result) {
            case AiMatchResult.PlayerWon:
                message = 'You won the match!';
                break;

            case AiMatchResult.BotWon:
                message = 'The AI won the match.';
                break;

            case AiMatchResult.Draw:
                message = 'The match ended in a draw.';
                break;

            case AiMatchResult.PlayerResigned:
                message = 'You resigned from this match.';
                break;
        }

        return (
            <div
                role="status"
                className="
                    flex items-center justify-center
                    gap-2 rounded-xl border
                    border-cyan-400/30 bg-[#0d2852]/80
                    p-3 text-center text-sm text-cyan-100
                "
            >
                <CheckCircle2 size={18} />
                {message}
            </div>
        );
    }

    if (isThinking) {
        return (
            <div
                role="status"
                className="
                    flex items-center justify-center
                    gap-2 rounded-xl border
                    border-purple-400/35
                    bg-purple-500/15 p-3
                    text-sm text-purple-100
                "
            >
                <LoaderCircle
                    size={18}
                    className="animate-spin"
                />

                AI is thinking...
            </div>
        );
    }

    return (
        <div
            role="status"
            className="
                flex items-center justify-center
                gap-2 rounded-xl border
                border-emerald-400/35
                bg-emerald-500/10 p-3
                text-sm text-emerald-200
            "
        >
            <Bot size={18} />
            Your turn — place a black stone
        </div>
    );
}