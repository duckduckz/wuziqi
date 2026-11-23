import { Check, Crown, Shield, Sprout } from 'lucide-react';
import { AiDifficulty, type AiDifficulty as AiDifficultyType } from '@/types/api';

interface AiDifficultySelectorProps {
    value: AiDifficultyType;
    onChange: (value: AiDifficultyType) => void;
    disabled?: boolean;
}

const options = [
    {
        value: AiDifficulty.Beginner,
        name: 'Beginner',
        Icon: Sprout,
    },
    {
        value: AiDifficulty.Intermediate,
        name: 'Intermediate',
        Icon: Shield,
    },
    {
        value: AiDifficulty.Advanced,
        name: 'Advanced',
        Icon: Crown,
    },
] as const;

export function AiDifficultySelector({
    value,
    onChange,
    disabled = false,
}: AiDifficultySelectorProps) {
    return (
        <section className="ink-play__difficulty-section">
            <h2 className="ink-play__brush-heading">Choose Difficulty</h2>
            <div className="ink-play__difficulty-grid" role="group" aria-label="AI difficulty">
                {options.map(({ value: option, name, Icon }) => {
                    const selected = value === option;
                    return (
                        <button
                            key={option}
                            type="button"
                            className="ink-play__difficulty-card"
                            data-selected={selected}
                            aria-pressed={selected}
                            disabled={disabled}
                            onClick={() => onChange(option)}
                        >
                            <span className="ink-play__difficulty-icon" aria-hidden="true">
                                <Icon size={35} strokeWidth={1.8} />
                            </span>
                            <span className="ink-play__difficulty-copy">
                                <span className="ink-play__difficulty-name">{name}</span>

                            </span>
                            {selected && (
                                <span className="ink-play__difficulty-check" aria-hidden="true">
                                    <Check size={24} strokeWidth={2.3} />
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
