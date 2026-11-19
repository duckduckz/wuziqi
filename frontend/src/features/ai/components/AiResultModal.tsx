import { useEffect, useRef, type SyntheticEvent } from 'react';

import { Link } from 'react-router';

import {
    Bot,
    Home,
    RotateCcw,
    Trophy,
    X,
} from 'lucide-react';

import { AiMatchResult, type AiMatch } from '@/types/api';

import { Button } from '@/components/ui';

interface AiResultModalProps {
    open: boolean;
    match: AiMatch;
    onClose: () => void;
}

function getResultPresentation(match: AiMatch) {
    switch (match.result) {
        case AiMatchResult.PlayerWon:
            return {
                title: 'Victory!',
                message: 'Congratulations! You defeated CloudBoard AI.',
                artwork: '/assets/game-results/victory-decoration.webp',
                color: 'text-amber-300',
            };

        case AiMatchResult.BotWon:
            return {
                title: 'Defeat',
                message: 'CloudBoard AI won this match. Try another strategy!',
                artwork: '/assets/game-results/defeat-decoration.webp',
                color: 'text-rose-300',
            };

        case AiMatchResult.Draw:
            return {
                title: 'Draw!',
                message: 'Neither player achieved five in a row.',
                artwork: '/assets/game-results/draw-decoration.webp',
                color: 'text-cyan-200',
            };

        case AiMatchResult.PlayerResigned:
            return {
                title: 'Resigned',
                message: 'You resigned from this AI match.',
                artwork: '/assets/game-results/defeat-decoration.webp',
                color: 'text-rose-300',
            };

        default:
            return {
                title: 'Match Complete',
                message: 'The AI match has finished.',
                artwork: '/assets/game-results/draw-decoration.webp',
                color: 'text-cyan-200',
            };
    }
}

export function AiResultModal({
    open,
    match,
    onClose,
}: AiResultModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) {
            return;
        }

        if (open && !dialog.open) {
            dialog.showModal();
        }

        if (!open && dialog.open) {
            dialog.close();
        }

        return () => {
            if (dialog.open) {
                dialog.close();
            }
        };
    }, [open]);

    function handleCancel(
        event: SyntheticEvent<HTMLDialogElement>
    ): void {
        event.preventDefault();
        onClose();
    }

    const presentation = getResultPresentation(match);

    return (
        <dialog
            ref={dialogRef}
            aria-label="AI game result"
            className="arena-result-dialog"
            onCancel={handleCancel}
        >
            <div className="relative overflow-hidden rounded-2xl">
                <button
                    type="button"
                    autoFocus
                    aria-label="Close AI result"
                    onClick={onClose}
                    className="
                        absolute right-4 top-4 z-20
                        flex h-10 w-10 items-center
                        justify-center rounded-full
                        border border-cyan-400/50
                        bg-slate-950/80 text-white
                        hover:bg-slate-800
                    "
                >
                    <X size={20} />
                </button>

                <div
                    className="
                        relative min-h-72 overflow-hidden
                        bg-[#081a37] px-6 py-8
                        text-center
                    "
                >
                    <img
                        src={presentation.artwork}
                        alt=""
                        className="
                            pointer-events-none absolute inset-0
                            h-full w-full object-cover opacity-55
                        "
                    />

                    <div
                        className="
                            pointer-events-none absolute inset-0
                            bg-gradient-to-b
                            from-[#07132d]/60
                            via-[#07132d]/35
                            to-[#07162f]
                        "
                    />

                    <div className="relative z-10">
                        <h2 className="text-xl font-black text-white">
                            AI Game Result
                        </h2>

                        <div className="mx-auto mt-5 flex h-20 w-20 items-center justify-center rounded-full border border-amber-300/50 bg-slate-950/60">
                            {match.result === AiMatchResult.PlayerWon ? (
                                <Trophy
                                    size={46}
                                    className="text-amber-300"
                                />
                            ) : (
                                <Bot
                                    size={42}
                                    className="text-cyan-200"
                                />
                            )}
                        </div>

                        <h3
                            className={`
                                mt-4 text-4xl font-black
                                italic sm:text-5xl
                                ${presentation.color}
                            `}
                        >
                            {presentation.title}
                        </h3>

                        <p className="mt-3 text-sm text-slate-200">
                            {presentation.message}
                        </p>
                    </div>
                </div>

                <div className="space-y-5 p-5 sm:p-7">
                    <div
                        className="
                            grid grid-cols-2 gap-4
                            rounded-xl border border-cyan-400/25
                            bg-[#10254b] p-4
                        "
                    >
                        <div className="text-center">
                            <p className="font-bold text-white">
                                You
                            </p>
                            <p className="mt-1 text-xs text-slate-300">
                                Black
                            </p>
                        </div>

                        <div className="text-center">
                            <p className="font-bold text-white">
                                CloudBoard AI
                            </p>
                            <p className="mt-1 text-xs text-slate-300">
                                White
                            </p>
                        </div>
                    </div>

                    <div className="text-center text-sm text-slate-300">
                        {match.lastMoveNumber} total moves
                        {' · '}
                        {match.finishedAt
                            ? new Date(
                                match.finishedAt
                            ).toLocaleString()
                            : 'Finished'}
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                        <Link
                            to="/lobby"
                            className="
                                inline-flex min-h-11 items-center
                                gap-2 rounded-xl border
                                border-cyan-400/40
                                px-5 text-sm font-semibold
                                text-white hover:bg-cyan-400/10
                            "
                        >
                            <Home size={17} />
                            Back to Lobby
                        </Link>

                        <Link
                            to="/play"
                            className="
                                inline-flex min-h-11 items-center
                                gap-2 rounded-xl bg-cyan-400
                                px-5 text-sm font-bold
                                text-slate-950 hover:bg-cyan-300
                            "
                        >
                            <RotateCcw size={17} />
                            Play Again
                        </Link>

                        <Button
                            variant="outline"
                            onClick={onClose}
                        >
                            View Board
                        </Button>
                    </div>

                    <p className="text-center text-xs text-slate-400">
                        AI practice matches do not change your
                        multiplayer Elo rating.
                    </p>
                </div>
            </div>
        </dialog>
    );
}