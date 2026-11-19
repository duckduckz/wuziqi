import {
    AiDifficulty,
    type AiDifficulty as AiDifficultyType,
} from '@/types/api';

export function getDifficultyName(
    difficulty: AiDifficultyType
): string {
    switch (difficulty) {
        case AiDifficulty.Beginner:
            return 'Beginner';

        case AiDifficulty.Intermediate:
            return 'Intermediate';

        case AiDifficulty.Advanced:
            return 'Advanced';

        default:
            return 'Unknown';
    }
}