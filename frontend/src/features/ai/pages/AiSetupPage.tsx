import { useState } from 'react';
import { Play } from 'lucide-react';

import { AiDifficulty, type AiDifficulty as AiDifficultyType } from '@/types/api';
import { Button } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { AiDifficultySelector } from '../components/AiDifficultySelector';
import { RecentAiMatches } from '../components/RecentAiMatches';
import { useCreateAiGame } from '../hooks/useCreateAiGame';

export function AiSetupPage() {
    const [difficulty, setDifficulty] = useState<AiDifficultyType>(
            AiDifficulty.Beginner
        );

    const createGame = useCreateAiGame();

    return (
        <div
            className="ink-ui ink-ai-setup"
            data-ink-theme="light"
        >

            <header className="ink-ai-setup__hero ink-page-header">
                <span
                    className="ink-ai-setup__hero-decoration"
                    aria-hidden="true"
                />

                <svg
                    className="ink-ai-setup__orbit"
                    viewBox="0 0 400 140"
                    fill="none"
                    aria-hidden="true"
                    focusable="false"
                >
                    <path
                        d="
                            M 76 122
                            C 65 73, 108 21, 175 24
                            C 224 26, 252 52, 262 82
                        "
                        stroke="#698176"
                        strokeWidth="5"
                        strokeLinecap="round"
                        opacity="0.48"
                    />

                    <path
                        d="
                            M 88 116
                            C 75 72, 127 33, 178 35
                        "
                        stroke="#345459"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        opacity="0.5"
                    />

                    <path
                        d="
                            M 180 82
                            L 224 54
                            L 265 62
                            L 305 41
                            L 349 66
                        "
                        stroke="#8A8C76"
                        strokeWidth="1.1"
                        opacity="0.68"
                    />

                    <path
                        d="
                            M 224 54
                            L 255 96
                            L 305 41
                            M 265 62
                            L 349 66
                            L 355 103
                            L 308 112
                            L 255 96
                        "
                        stroke="#8A8C76"
                        strokeWidth="1"
                        opacity="0.44"
                    />

                    {[
                        [180, 82],
                        [224, 54],
                        [265, 62],
                        [305, 41],
                        [349, 66],
                        [255, 96],
                        [355, 103],
                        [308, 112],
                    ].map(([cx, cy], index) => (
                        <circle
                            key={index}
                            cx={cx}
                            cy={cy}
                            r={index % 3 === 0 ? 4 : 3}
                            fill={
                                index % 2 === 0
                                    ? '#688779'
                                    : '#B28B54'
                            }
                        />
                    ))}
                </svg>

                <div className="ink-ai-setup__hero-copy">
                    <div className="ink-ai-setup__title-row">
                        <h1 className="ink-ai-setup__title ink-page-title">
                            Solo Play
                        </h1>

                        <span
                            className="ink-ai-setup__seal"
                            aria-hidden="true"
                        >
                            智
                        </span>
                    </div>
                </div>
            </header>

            {/* difficulty selection */}
            <section
                className="ink-ai-setup__main"
                aria-label="AI match setup"
            >
                <AiDifficultySelector
                    value={difficulty}
                    onChange={setDifficulty}
                    disabled={createGame.isPending}
                />

                {createGame.isError && (
                    <p
                        role="alert"
                        className="ink-ai-setup__error"
                    >
                        {toApiError(
                            createGame.error
                        ).message}
                    </p>
                )}

                {/* red decorative button */}
                <div className="ink-ai-setup__start">
                    <Button
                        size="lg"
                        isLoading={createGame.isPending}
                        disabled={createGame.isPending}
                        onClick={() => {
                            createGame.mutate(difficulty);
                        }}
                    >
                        <Play
                            size={20}
                            aria-hidden="true"
                        />

                        Start
                    </Button>
                </div>
            </section>

            {/* existing match history */}
            <section
                className="ink-ai-setup__recent"
                aria-label="Recent AI matches"
            >
                <RecentAiMatches />
            </section>
        </div>
    );
}