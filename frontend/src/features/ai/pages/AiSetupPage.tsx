import { useState } from 'react';
import { Link } from 'react-router';

import { ArrowLeft, Bot, Play } from 'lucide-react';

import { AiDifficulty, type AiDifficulty as AiDifficultyType } from '@/types/api';

import { Button, Panel } from '@/components/ui';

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
        <div className="space-y-6">
            <Link
                to="/lobby"
                className="
                    inline-flex items-center gap-2
                    text-sm text-cyan-200
                    hover:text-white
                "
            >
                <ArrowLeft size={16} />
                Back to Lobby
            </Link>

            <Panel tone="glow">
                <div
                    className="
                        grid items-center gap-6
                        md:grid-cols-[minmax(0,1fr)_240px]
                    "
                >
                    <div>
                        <span
                            className="
                                inline-flex items-center gap-2
                                rounded-full border
                                border-purple-400/40
                                bg-purple-500/15 px-3 py-1
                                text-xs font-bold text-purple-200
                            "
                        >
                            <Bot size={15} />
                            Solo Practice
                        </span>

                        <h1 className="mt-4 text-3xl font-black text-white">
                            Play vs AI
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">
                            Challenge CloudBoard AI, practice your
                            Gomoku strategy, and improve at your
                            own pace. Your AI matches are saved
                            independently from multiplayer games.
                        </p>

                        <p className="mt-3 text-xs text-cyan-200">
                            You play Black and always make the first move.
                        </p>
                    </div>

                    <img
                        src="/assets/decorations/moon-glow.webp"
                        alt=""
                        className="
                            mx-auto h-44 w-full
                            object-contain
                        "
                    />
                </div>
            </Panel>

            <Panel>
                <AiDifficultySelector
                    value={difficulty}
                    onChange={setDifficulty}
                    disabled={createGame.isPending}
                />

                {createGame.isError && (
                    <p
                        role="alert"
                        className="mt-4 text-sm text-rose-300"
                    >
                        {toApiError(createGame.error).message}
                    </p>
                )}

                <div className="mt-6 flex justify-center">
                    <Button
                        size="lg"
                        isLoading={createGame.isPending}
                        disabled={createGame.isPending}
                        onClick={() => {
                            createGame.mutate(difficulty);
                        }}
                    >
                        <Play size={18} />
                        Start AI Match
                    </Button>
                </div>
            </Panel>

            <RecentAiMatches />
        </div>
    );
}