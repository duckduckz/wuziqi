import {
    Crown,
    Shield,
    Sprout,
} from 'lucide-react';

import { AiDifficulty, type AiDifficulty as AiDifficultyType } from '@/types/api';
import { InkSectionTitle } from '@/components/ui';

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
        <div className="ink-ai-setup__difficulty">
            <InkSectionTitle>
                Choose AI Difficulty
            </InkSectionTitle>

            <p className="ink-ai-setup__section-description">
                Select the opponent you want to challenge.
            </p>

            <div
                aria-label="AI difficulty"
                className="ink-ai-setup__difficulty-list"
            >
                {difficulties.map((difficulty) => {
                    const Icon = difficulty.icon;

                    const selected =
                        value === difficulty.value;

                    return (
                        <button
                            key={difficulty.value}
                            type="button"
                            aria-pressed={selected}
                            data-selected={selected}
                            disabled={disabled}
                            className="ink-ai-setup__difficulty-option"
                            onClick={() => {
                                onChange(
                                    difficulty.value
                                );
                            }}
                        >
                            <Icon
                                size={28}
                                aria-hidden="true"
                                className="ink-ai-setup__difficulty-icon"
                            />

                            <span className="ink-ai-setup__difficulty-name">
                                {difficulty.title}
                            </span>

                            <span className="ink-ai-setup__difficulty-description">
                                {difficulty.description}
                            </span>

                            {selected && (
                                <span className="ink-ai-setup__selected">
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