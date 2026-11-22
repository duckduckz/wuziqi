import { useState } from 'react';
import { Link } from 'react-router';

import { ArrowLeft, Bot, Play } from 'lucide-react';

import { AiDifficulty, type AiDifficulty as AiDifficultyType } from '@/types/api';

import { Button } from '@/components/ui';

import { toApiError } from '@/lib/api/apiError';

import { AiDifficultySelector } from '../components/AiDifficultySelector';
import { RecentAiMatches } from '../components/RecentAiMatches';
import { useCreateAiGame } from '../hooks/useCreateAiGame';

export function AiSetupPage() {
    const [difficulty, setDifficulty] =
        useState<AiDifficultyType>(
            AiDifficulty.Beginner
        );

    const createGame = useCreateAiGame();

    return (
        <div
            className="ink-ui ink-ai-setup"
            data-ink-theme="light"
        >
            <Link
                to="/lobby"
                className="ink-ai-setup__back"
            >
                <ArrowLeft
                    size={16}
                    aria-hidden="true"
                />

                Back to Lobby
            </Link>

            <header className="ink-ai-setup__hero">
                <span
                    className="ink-ai-setup__hero-decoration"
                    aria-hidden="true"
                />

                <div className="ink-ai-setup__hero-copy">
                    <p className="ink-ai-setup__eyebrow">
                        <Bot
                            size={16}
                            aria-hidden="true"
                        />

                        Solo Practice
                    </p>

                    <h1 className="ink-ai-setup__title">
                        Play vs AI
                    </h1>

                    <p className="ink-ai-setup__description">
                        Challenge CloudBoard AI, practice
                        your Gomoku strategy, and improve
                        at your own pace.
                    </p>

                    <p className="ink-ai-setup__description">
                        Your AI matches are saved
                        independently from multiplayer
                        games.
                    </p>

                    <p className="ink-ai-setup__note">
                        You play Black and always make
                        the first move.
                    </p>
                </div>
            </header>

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
                            size={18}
                            aria-hidden="true"
                        />

                        Start AI Match
                    </Button>
                </div>
            </section>

            <section
                className="ink-ai-setup__recent"
                aria-label="Recent AI matches"
            >
                <RecentAiMatches />
            </section>
        </div>
    );
}