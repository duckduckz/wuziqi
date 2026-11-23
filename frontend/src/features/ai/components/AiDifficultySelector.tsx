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
        icon: Sprout,
    },
    {
        value: AiDifficulty.Intermediate,
        title: 'Intermediate',
        icon: Shield,
    },
    {
        value: AiDifficulty.Advanced,
        title: 'Advanced',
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
                Choose Difficulty
            </InkSectionTitle>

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