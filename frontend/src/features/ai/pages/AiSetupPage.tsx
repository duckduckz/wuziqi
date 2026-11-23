import { useState } from 'react';
import { Play } from 'lucide-react';
import { AiDifficulty, type AiDifficulty as AiDifficultyType } from '@/types/api';
import { toApiError } from '@/lib/api/apiError';
import { PlayShell } from '@/features/play/components/PlayShell';
import { AiDifficultySelector } from '../components/AiDifficultySelector';
import { RecentAiMatches } from '../components/RecentAiMatches';
import { useCreateAiGame } from '../hooks/useCreateAiGame';

export function AiSetupPage() {
    const [difficulty, setDifficulty] = useState<AiDifficultyType>(AiDifficulty.Beginner);
    const createGame = useCreateAiGame();

    return (
        <PlayShell mode="ai">
            <div className="ink-play__ai-page">
                <AiDifficultySelector
                    value={difficulty}
                    onChange={setDifficulty}
                    disabled={createGame.isPending}
                />

                {createGame.isError && (
                    <p className="ink-play__error" role="alert">
                        {toApiError(createGame.error).message}
                    </p>
                )}

                <div className="ink-play__start-zone">
                    <button
                        type="button"
                        className="ink-play__lacquer-button ink-play__lacquer-button--ai"
                        disabled={createGame.isPending}
                        onClick={() => createGame.mutate(difficulty)}
                    >
                        <Play size={24} aria-hidden="true" />
                        {createGame.isPending ? 'Starting...' : 'Start'}
                    </button>
                </div>

                <RecentAiMatches />
            </div>
        </PlayShell>
    );
}
