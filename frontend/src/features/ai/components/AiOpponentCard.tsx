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
        <div
            className="
                relative overflow-hidden rounded-xl
                border border-purple-400/35
                bg-gradient-to-br
                from-[#122e59] to-[#121837]
                p-4
            "
        >
            <img
                src="/assets/decorations/moon-glow.webp"
                alt=""
                aria-hidden="true"
                className="
                    pointer-events-none absolute
                    -right-10 -top-12
                    h-40 w-40 object-contain opacity-20
                "
            />

            <div className="relative flex items-center gap-3">
                <div
                    className="
                        flex h-14 w-14 shrink-0
                        items-center justify-center
                        rounded-full border
                        border-purple-400/60
                        bg-[#192957]
                    "
                >
                    <Bot
                        size={30}
                        className="text-purple-200"
                    />
                </div>

                <div className="min-w-0">
                    <h3 className="font-bold text-white">
                        CloudBoard AI
                    </h3>

                    <p className="text-xs text-purple-200">
                        {getDifficultyName(difficulty)} Difficulty
                    </p>

                    <p className="mt-1 text-xs text-slate-300">
                        White Stones
                    </p>
                </div>
            </div>

            <div className="relative mt-4 flex items-center gap-2">
                <Cpu
                    size={16}
                    className="text-cyan-300"
                />

                <span
                    role="status"
                    className="text-sm text-slate-200"
                >
                    {isThinking
                        ? 'AI is thinking...'
                        : 'Ready to play'}
                </span>
            </div>
        </div>
    );
}
