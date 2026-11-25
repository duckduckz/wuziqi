import {
    Bot,
    Home,
    RotateCcw,
    Trophy,
} from 'lucide-react';

import { Link } from 'react-router';

import {
    AiMatchResult,
    type AiMatch,
} from '@/types/api';

import {
    Button,
    Modal,
} from '@/components/ui';

interface AiResultModalProps {
    open: boolean;
    match: AiMatch;
    onClose: () => void;
}

function getResultPresentation(
    match: AiMatch
) {
    switch (match.result) {
        case AiMatchResult.PlayerWon:
            return {
                title: 'Victory!',
                message:
                    'Congratulations! You defeated CloudBoard AI.',
                kind: 'victory',
            };

        case AiMatchResult.BotWon:
            return {
                title: 'Defeat',
                message:
                    'CloudBoard AI won this match. Try another strategy!',
                kind: 'defeat',
            };

        case AiMatchResult.Draw:
            return {
                title: 'Draw!',
                message:
                    'Neither player achieved five in a row.',
                kind: 'draw',
            };

        case AiMatchResult.PlayerResigned:
            return {
                title: 'Resigned',
                message:
                    'You resigned from this AI match.',
                kind: 'defeat',
            };

        default:
            return {
                title: 'Match Complete',
                message:
                    'The AI match has finished.',
                kind: 'draw',
            };
    }
}

export function AiResultModal({
    open,
    match,
    onClose,
}: AiResultModalProps) {
    const presentation =
        getResultPresentation(match);

    const isVictory =
        match.result === AiMatchResult.PlayerWon;

    return (
        <Modal
            open={open}
            title="AI Game Result"
            onClose={onClose}
            size="wide"
        >
            <div
                className="ink-ai-result"
                data-result={presentation.kind}
            >
                <div className="ink-ai-result__hero">
                    <div
                        className="ink-result__seal"
                        aria-hidden="true"
                    >
                        {isVictory ? (
                            <Trophy size={36} />
                        ) : (
                            <Bot size={36} />
                        )}
                    </div>

                    <h3 className="ink-ai-result__title">
                        {presentation.title}
                    </h3>

                    <p className="ink-ai-result__description">
                        {presentation.message}
                    </p>
                </div>

                <div className="ink-ai-result__players">
                    <div>
                        <strong>You</strong>
                        <span>Black</span>
                    </div>

                    <span className="ink-ai-result__vs">
                        VS
                    </span>

                    <div>
                        <strong>CloudBoard AI</strong>
                        <span>White</span>
                    </div>
                </div>

                <p className="ink-ai-result__summary">
                    {match.lastMoveNumber} total moves
                    {' · '}
                    {match.finishedAt
                        ? new Date(
                            match.finishedAt
                        ).toLocaleString()
                        : 'Finished'}
                </p>

                <div className="ink-ai-result__actions">
                    <Link
                        to="/lobby"
                        className="ink-ai-result__link"
                    >
                        <Home
                            size={17}
                            aria-hidden="true"
                        />

                        Back to Lobby
                    </Link>

                    <Link
                        to="/play"
                        className="
                            ink-ai-result__link
                            ink-ai-result__link--primary
                        "
                    >
                        <RotateCcw
                            size={17}
                            aria-hidden="true"
                        />

                        Play Again
                    </Link>

                    <Button
                        variant="outline"
                        onClick={onClose}
                    >
                        View Board
                    </Button>
                </div>

                <p className="ink-ai-result__note">
                    AI practice matches do not change
                    your multiplayer Elo rating.
                </p>
            </div>
        </Modal>
    );
}
