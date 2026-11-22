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

import {
    getGameResultPresentation,
} from '../utils/gameResultPresentation';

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
        Date.parse(finishedAt) -
            Date.parse(startedAt)
    );

    const minutes = Math.floor(
        milliseconds / 60_000
    );

    const seconds = Math.floor(
        (milliseconds % 60_000) / 1_000
    );

    return `${minutes}m ${seconds}s`;
}

function getMatchScore(
    game: GameDetails
): string {
    if (game.result === GameResult.Draw) {
        return '½ – ½';
    }

    if (
        game.winnerUserId === game.blackPlayerId
    ) {
        return '1 – 0';
    }

    if (
        game.winnerUserId === game.whitePlayerId
    ) {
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
        game.winnerUserId ===
        game.blackPlayerId;

    const whiteWon =
        game.winnerUserId ===
        game.whitePlayerId;

    const roomLabel =
        room?.name ??
        game.roomId.slice(0, 8);

    const ResultIcon =
        result.kind === 'victory'
            ? Trophy
            : result.kind === 'defeat'
                ? HeartCrack
                : result.kind === 'draw'
                    ? Handshake
                    : Trophy;

    return (
        <section
            className="ink-result"
            data-result={result.kind}
            aria-label="Game result"
        >
            {/* Traditional result seal */}
            <header className="ink-result__hero">
                <p className="ink-result__eyebrow">
                    CloudBoard Arena
                </p>

                <div
                    className="ink-result__seal"
                    aria-hidden="true"
                >
                    <ResultIcon
                        size={38}
                        strokeWidth={1.6}
                    />
                </div>

                <h2 className="ink-result__title">
                    {result.title}
                </h2>

                <p className="ink-result__description">
                    {result.description}
                </p>

                <p className="ink-result__room">
                    Standard (15×15)
                    <span aria-hidden="true">
                        {' · '}
                    </span>
                    Room: {roomLabel}
                </p>

                {result.isForfeit && (
                    <span className="ink-result__forfeit">
                        Finished by Forfeit
                    </span>
                )}
            </header>

            {/* Real match players and score */}
            <div className="ink-result__body">
                <div className="ink-result__players">
                    <GameResultPlayerCard
                        game={game}
                        playerId={game.blackPlayerId}
                        color="black"
                        isWinner={blackWon}
                        isViewer={
                            viewerUserId ===
                            game.blackPlayerId
                        }
                    />

                    <div className="ink-result__score">
                        <span className="ink-result__score-label">
                            Match Score
                        </span>

                        <strong className="ink-result__score-value">
                            {getMatchScore(game)}
                        </strong>

                        <span className="ink-result__score-caption">
                            Black — White
                        </span>
                    </div>

                    <GameResultPlayerCard
                        game={game}
                        playerId={game.whitePlayerId}
                        color="white"
                        isWinner={whiteWon}
                        isViewer={
                            viewerUserId ===
                            game.whitePlayerId
                        }
                    />
                </div>

                {/* Match metadata */}
                <div className="ink-result__statistics">
                    <div className="ink-result__stat">
                        <Grid3X3
                            size={19}
                            aria-hidden="true"
                        />

                        <span>Game Mode</span>

                        <strong>
                            Standard 15×15
                        </strong>
                    </div>

                    <div className="ink-result__stat">
                        <Clock3
                            size={19}
                            aria-hidden="true"
                        />

                        <span>Duration</span>

                        <strong>
                            {formatDuration(
                                game.startedAt,
                                game.finishedAt
                            )}
                        </strong>
                    </div>

                    <div className="ink-result__stat">
                        <Trophy
                            size={19}
                            aria-hidden="true"
                        />

                        <span>Total Moves</span>

                        <strong>
                            {game.lastMoveNumber}
                        </strong>
                    </div>

                    <div className="ink-result__stat">
                        <CalendarDays
                            size={19}
                            aria-hidden="true"
                        />

                        <span>Finished At</span>

                        <strong>
                            {game.finishedAt
                                ? new Date(
                                    game.finishedAt
                                ).toLocaleString()
                                : 'Unavailable'}
                        </strong>
                    </div>
                </div>

                {/* Existing navigation business logic */}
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
