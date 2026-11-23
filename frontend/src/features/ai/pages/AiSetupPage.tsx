import { useState } from 'react';
import { Play } from 'lucide-react';

import {
    AiDifficulty,
    type AiDifficulty as AiDifficultyType,
} from '@/types/api';

import { toApiError } from '@/lib/api/apiError';

import { PlayShell } from '@/features/play/components/PlayShell';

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
        <PlayShell mode="ai">
            <div className="space-y-9">
                <AiDifficultySelector
                    value={difficulty}
                    onChange={setDifficulty}
                    disabled={createGame.isPending}
                />

                {createGame.isError && (
                    <p
                        role="alert"
                        className="
                            rounded-lg border
                            border-red-300 bg-red-50
                            p-3 text-sm text-red-800
                        "
                    >
                        {toApiError(createGame.error).message}
                    </p>
                )}

                <div className="flex flex-col items-center gap-3">
                    <button
                        type="button"
                        disabled={createGame.isPending}
                        onClick={() => {
                            createGame.mutate(difficulty);
                        }}
                        className="
                            inline-flex min-h-16
                            min-w-64 items-center
                            justify-center gap-3
                            rounded-xl border-2
                            border-[#7f211b] bg-[#af3023]
                            px-8 py-4 font-serif
                            text-xl font-bold text-white
                            shadow-[0_6px_0_#76251e]
                            transition-colors
                            hover:bg-[#92251e]
                            disabled:cursor-not-allowed
                            disabled:opacity-60
                        "
                    >
                        <Play size={24} />

                        {createGame.isPending
                            ? 'Starting...'
                            : 'Start'}
                    </button>

                    <p className="text-xs text-[#74695e]">
                        You play Black and make the first move.
                    </p>
                </div>

                <RecentAiMatches />
            </div>
        </PlayShell>
    );
}
