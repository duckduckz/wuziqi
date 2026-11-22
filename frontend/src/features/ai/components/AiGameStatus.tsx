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
                className="ink-ai-game__status"
                data-state="finished"
            >
                <CheckCircle2
                    size={18}
                    aria-hidden="true"
                />

                {message}
            </div>
        );
    }

    if (isThinking) {
        return (
            <div
                role="status"
                className="ink-ai-game__status"
                data-state="thinking"
            >
                <LoaderCircle
                    size={18}
                    className="animate-spin"
                    aria-hidden="true"
                />

                AI is thinking...
            </div>
        );
    }

    return (
        <div
            role="status"
            className="ink-ai-game__status"
            data-state="turn"
        >
            <Bot
                size={18}
                aria-hidden="true"
            />

            Your turn — place a black stone
        </div>
    );
}