import {
    Crown,
    Shield,
    Sprout,
    Check,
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
        description:
            'A friendly opponent that chooses random moves.',
        icon: Sprout,
    },
    {
        value: AiDifficulty.Intermediate,
        title: 'Intermediate',
        description:
            'Looks for wins, blocks threats, and builds lines.',
        icon: Shield,
    },
    {
        value: AiDifficulty.Advanced,
        title: 'Advanced',
        description:
            'Uses stronger positional attack and defense.',
        icon: Crown,
    },
] as const;

export function AiDifficultySelector({
    value,
    onChange,
    disabled = false,
}: AiDifficultySelectorProps) {
    return (
        <section className="space-y-5">
            <h2
                className="
                    w-fit rounded-sm bg-[#202c2b]
                    px-5 py-2 font-serif
                    text-lg font-bold text-white
                "
            >
                Choose Difficulty
            </h2>

            <div
                role="group"
                aria-label="AI difficulty"
                className="grid gap-5 lg:grid-cols-3"
            >
                {difficulties.map((difficulty) => {
                    const Icon = difficulty.icon;
                    const selected =
                        difficulty.value === value;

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
                                relative flex min-h-44
                                items-center gap-5
                                overflow-hidden rounded-xl
                                border-2 p-6 text-left
                                transition-all
                                focus-visible:outline-2
                                focus-visible:outline-offset-2
                                focus-visible:outline-[#9e3024]
                                disabled:cursor-not-allowed
                                disabled:opacity-60
                                ${
                                    selected
                                        ? 'border-[#72947a] bg-gradient-to-br from-[#e6f1df] to-[#c4d9c2] shadow-md'
                                        : 'border-[#dec8af] bg-gradient-to-br from-[#fffaf2] to-[#f1e6d6] hover:border-[#b18b65]'
                                }
                            `}
                        >
                            {selected && (
                                <span
                                    className="
                                        absolute right-0 top-0
                                        flex h-10 w-10
                                        items-center justify-center
                                        rounded-bl-xl
                                        bg-[#527e65] text-white
                                    "
                                >
                                    <Check size={22} />
                                </span>
                            )}

                            <div
                                className="
                                    flex h-16 w-16 shrink-0
                                    items-center justify-center
                                    rounded-full border-2
                                    border-[#8ca58b]
                                    bg-white/50
                                    text-[#436c55]
                                "
                            >
                                <Icon size={34} />
                            </div>

                            <div className="min-w-0">
                                <h3
                                    className="
                                        font-serif text-2xl
                                        font-bold text-[#27312c]
                                    "
                                >
                                    {difficulty.title}
                                </h3>

                                <p
                                    className="
                                        mt-2 text-sm leading-6
                                        text-[#5f6157]
                                    "
                                >
                                    {difficulty.description}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
