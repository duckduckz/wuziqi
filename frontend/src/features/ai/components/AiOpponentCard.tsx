import { Bot, Cpu } from 'lucide-react';

import type { AiDifficulty } from '@/types/api';

import { getDifficultyName } from '../utils/aiDifficulty';

interface AiOpponentCardProps {
    difficulty: AiDifficulty;
    isThinking: boolean;
}

export function AiOpponentCard({
    difficulty,
    isThinking,
}: AiOpponentCardProps) {
    return (
        <div className="ink-ai-game__player-row">
            <span className="ink-ai-game__bot-avatar">
                <Bot
                    size={27}
                    aria-hidden="true"
                />
            </span>

            <span className="ink-ai-game__player-details">
                <strong>CloudBoard AI</strong>

                <small>
                    {getDifficultyName(difficulty)}
                    {' '}Difficulty
                </small>

                <small>White Stones</small>

                <span
                    role="status"
                    className="ink-ai-game__thinking"
                >
                    <Cpu
                        size={13}
                        aria-hidden="true"
                    />

                    {isThinking
                        ? 'AI is thinking...'
                        : 'Ready to play'}
                </span>
            </span>

            <span
                className="ink-ai-game__stone"
                data-color="white"
                aria-label="White stone"
            />
        </div>
    );
}