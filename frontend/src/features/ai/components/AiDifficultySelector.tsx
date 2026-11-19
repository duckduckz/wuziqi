import {
    Bot,
    Crown,
    Shield,
    Sprout,
} from 'lucide-react';

import {
    AiDifficulty,
    type AiDifficulty as AiDifficultyType,
} from '@/types/api';

interface AiDifficultySelectorProps {
    value: AiDifficultyType;
    onChange: (value: AiDifficultyType) => void;
    disabled?: boolean;
}

const difficulties = [
    {
        value: AiDifficulty.Beginner,
        title: 'Beginner',
        description: 'A friendly opponent that chooses random moves.',
        icon: Sprout,
        color: 'border-cyan-400',
    },
    {
        value: AiDifficulty.Intermediate,
        title: 'Intermediate',
        description: 'Looks for wins, blocks threats, and builds lines.',
        icon: Shield,
        color: 'border-purple-400',
    },
    {
        value: AiDifficulty.Advanced,
        title: 'Advanced',
        description: 'Uses stronger positional attack and defense.',
        icon: Crown,
        color: 'border-amber-400',
    },
] as const;

export function AiDifficultySelector({
    value,
    onChange,
    disabled = false,
}: AiDifficultySelectorProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <Bot
                    size={22}
                    className="text-cyan-300"
                />

                <div>
                    <h2 className="text-lg font-bold text-white">
                        Choose AI Difficulty
                    </h2>

                    <p className="text-sm text-slate-300">
                        Select the opponent you want to challenge.
                    </p>
                </div>
            </div>

            <div
                aria-label="AI difficulty"
                className="grid gap-3 md:grid-cols-3"
            >
                {difficulties.map((difficulty) => {
                    const Icon = difficulty.icon;
                    const selected = value === difficulty.value;

                    return (
                        <button
                            key={difficulty.value}
                            type="button"
                            aria-pressed={selected}
                            disabled={disabled}
                            onClick={() => {
                                onChange(difficulty.value);
                            }}
                            className={`
                                flex min-h-44 flex-col
                                items-start rounded-xl border-2
                                p-4 text-left transition-all
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-cyan-300
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                                ${
                                    selected
                                        ? `${difficulty.color} bg-[#153569] shadow-[0_0_20px_rgba(34,211,238,0.12)]`
                                        : 'border-white/15 bg-[#0b2042]/85 hover:border-cyan-400/40'
                                }
                            `}
                        >
                            <Icon
                                size={28}
                                className={
                                    selected
                                        ? 'text-cyan-200'
                                        : 'text-slate-300'
                                }
                            />

                            <h3 className="mt-4 font-bold text-white">
                                {difficulty.title}
                            </h3>

                            <p className="mt-2 text-xs leading-5 text-slate-300">
                                {difficulty.description}
                            </p>

                            {selected && (
                                <span className="mt-3 text-xs font-semibold text-cyan-300">
                                    Selected
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}