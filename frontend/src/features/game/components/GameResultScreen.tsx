import {
    CalendarDays,
    Clock3,
    Grid3X3,
    Handshake,
    HeartCrack,
    Trophy,
} from 'lucide-react';

import {
    GameResult,
    type GameDetails,
    type Guid,
    type RoomDetails,
} from '@/types/api';

import { getGameResultPresentation } from '../utils/gameResultPresentation';

import { GameResultPlayerCard } from './GameResultPlayerCard';
import { PostGameActions } from './PostGameActions';

interface GameResultScreenProps {
    game: GameDetails;
    room?: RoomDetails;
    viewerUserId?: Guid;
    onViewGame?: () => void;
}

function formatDuration(
    startedAt: string,
    finishedAt: string | null
): string {
    if (!finishedAt) {
        return 'Unavailable';
    }

    const milliseconds = Math.max(
        0,
        Date.parse(finishedAt) - Date.parse(startedAt)
    );

    const minutes = Math.floor(milliseconds / 60_000);
    const seconds = Math.floor(
        (milliseconds % 60_000) / 1_000
    );

    return `${minutes}m ${seconds}s`;
}

function getMatchScore(game: GameDetails): string {
    if (game.result === GameResult.Draw) {
        return '½ – ½';
    }

    if (game.winnerUserId === game.blackPlayerId) {
        return '1 – 0';
    }

    if (game.winnerUserId === game.whitePlayerId) {
        return '0 – 1';
    }

    return '–';
}

export function GameResultScreen({
    game,
    room,
    viewerUserId,
    onViewGame,
}: GameResultScreenProps) {
    const result = getGameResultPresentation(
        game,
        viewerUserId
    );

    const blackWon =
        game.winnerUserId === game.blackPlayerId;

    const whiteWon =
        game.winnerUserId === game.whitePlayerId;

    const isVictory = result.kind === 'victory';
    const isDefeat = result.kind === 'defeat';
    const isDraw = result.kind === 'draw';

    const accentColor = isVictory
        ? 'text-amber-300'
        : isDefeat
            ? 'text-rose-300'
            : 'text-cyan-200';

    const headingGlow = isVictory
        ? 'drop-shadow-[0_0_20px_rgba(251,191,36,0.8)]'
        : isDefeat
            ? 'drop-shadow-[0_0_16px_rgba(251,113,133,0.6)]'
            : 'drop-shadow-[0_0_16px_rgba(34,211,238,0.6)]';

    const roomLabel = room?.name ?? game.roomId.slice(0, 8);

    return (
        <section
            aria-label="Game result"
            className="overflow-hidden rounded-[24px] bg-[#07162f]/95"
        >
            {/* Decorative hero */}
            <div
                className="
                    relative flex min-h-[240px]
                    flex-col items-center justify-center
                    overflow-hidden px-5 py-7 text-center
                    sm:min-h-[270px]
                "
            >
                <img
                    src="/assets/game-results/defeat-decoration.webp"
                    alt=""
                    className="
                        pointer-events-none absolute inset-0
                        h-full w-full object-cover
                        object-center opacity-75
                    "
                />

                <div
                    className="
                        pointer-events-none absolute inset-0
                        bg-gradient-to-b
                        from-[#06122d]/65
                        via-[#07183b]/30
                        to-[#07162f]/95
                    "
                />

                <div className="relative z-10">
                    <h2 className="text-2xl font-black tracking-wide text-white sm:text-3xl">
                        Game Result
                    </h2>

                    <p className="mt-2 text-xs text-slate-200 sm:text-sm">
                        Standard (15 × 15)
                        <span className="mx-2 text-cyan-300">•</span>
                        Room: {roomLabel}
                    </p>

                    <div
                        className={`
                            mx-auto mt-5 flex h-20 w-20
                            items-center justify-center
                            rounded-full border
                            bg-slate-950/55
                            backdrop-blur-sm
                            ${accentColor}
                            ${
                                isVictory
                                    ? 'border-amber-300/70 shadow-[0_0_35px_rgba(245,158,11,0.4)]'
                                    : isDefeat
                                        ? 'border-rose-300/60 shadow-[0_0_25px_rgba(244,63,94,0.25)]'
                                        : 'border-cyan-300/60 shadow-[0_0_25px_rgba(34,211,238,0.25)]'
                            }
                        `}
                    >
                        {isVictory ? (
                            <Trophy size={48} strokeWidth={1.8} />
                        ) : isDefeat ? (
                            <HeartCrack size={44} strokeWidth={1.8} />
                        ) : isDraw ? (
                            <Handshake size={44} strokeWidth={1.8} />
                        ) : (
                            <Trophy size={44} strokeWidth={1.8} />
                        )}
                    </div>

                    <h3
                        className={`
                            mt-3 text-4xl font-black
                            italic tracking-wide
                            sm:text-5xl
                            ${accentColor}
                            ${headingGlow}
                        `}
                    >
                        {result.title}
                    </h3>

                    <p className="mx-auto mt-2 max-w-lg text-sm text-slate-100">
                        {result.description}
                    </p>

                    {result.isForfeit && (
                        <span
                            className="
                                mt-3 inline-block rounded-full
                                border border-amber-300/40
                                bg-slate-950/60 px-3 py-1
                                text-xs font-semibold text-amber-200
                            "
                        >
                            Finished by Forfeit
                        </span>
                    )}
                </div>
            </div>

            <div className="space-y-5 px-4 pb-5 pt-3 sm:px-6 sm:pb-6">
                {/* Player cards and match score */}
                <div
                    className="
                        grid grid-cols-1 items-center gap-3
                        sm:grid-cols-[minmax(0,1fr)_110px_minmax(0,1fr)]
                    "
                >
                    <GameResultPlayerCard
                        game={game}
                        playerId={game.blackPlayerId}
                        color="black"
                        isWinner={blackWon}
                        isViewer={viewerUserId === game.blackPlayerId}
                    />

                    <div className="text-center">
                        <p className="text-xs font-semibold uppercase tracking-widest text-cyan-200">
                            Score
                        </p>

                        <p className="mt-1 whitespace-nowrap text-3xl font-black text-white sm:text-4xl">
                            {getMatchScore(game)}
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                            Black – White
                        </p>
                    </div>

                    <GameResultPlayerCard
                        game={game}
                        playerId={game.whitePlayerId}
                        color="white"
                        isWinner={whiteWon}
                        isViewer={viewerUserId === game.whitePlayerId}
                    />
                </div>

                {/* Game statistics */}
                <div
                    className="
                        grid grid-cols-2 gap-3
                        rounded-xl border border-sky-400/30
                        bg-[#102855]/65 p-4
                        sm:grid-cols-4
                    "
                >
                    <div className="text-center">
                        <Grid3X3
                            size={20}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-2 text-xs text-slate-400">
                            Game Mode
                        </p>

                        <p className="mt-1 text-sm font-bold text-white">
                            Standard 15×15
                        </p>
                    </div>

                    <div className="text-center">
                        <Clock3
                            size={20}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-2 text-xs text-slate-400">
                            Duration
                        </p>

                        <p className="mt-1 text-sm font-bold text-white">
                            {formatDuration(
                                game.startedAt,
                                game.finishedAt
                            )}
                        </p>
                    </div>

                    <div className="text-center">
                        <Trophy
                            size={20}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-2 text-xs text-slate-400">
                            Total Moves
                        </p>

                        <p className="mt-1 text-sm font-bold text-white">
                            {game.lastMoveNumber}
                        </p>
                    </div>

                    <div className="text-center">
                        <CalendarDays
                            size={20}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-2 text-xs text-slate-400">
                            Played At
                        </p>

                        <p className="mt-1 text-sm font-bold text-white">
                            {game.finishedAt
                                ? new Date(
                                    game.finishedAt
                                ).toLocaleString()
                                : 'Unavailable'}
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <PostGameActions
                    game={game}
                    room={room}
                    viewerUserId={viewerUserId}
                    onViewGame={onViewGame}
                />
            </div>
        </section>
    );
}
