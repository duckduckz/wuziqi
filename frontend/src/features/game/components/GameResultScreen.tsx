import {
    CalendarDays,
    Clock3,
    Grid3X3,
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

const sealCharacters = {
    victory: '胜',
    defeat: '败',
    draw: '和',
    spectator: '终',
} as const;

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


    const blackMember = room?.players.find(
        (player) =>
            player.userId === game.blackPlayerId
    );

    const whiteMember = room?.players.find(
        (player) =>
            player.userId === game.whitePlayerId
    );


    const sealCharacter =
        sealCharacters[result.kind];

    return (
        <section
            className="ink-result"
            data-result={result.kind}
            aria-label="Game result"
        >

            <span
                className="
                    ink-result__art
                    ink-result__art--plum
                "
                aria-hidden="true"
            />

            <span
                className="
                    ink-result__art
                    ink-result__art--bamboo
                "
                aria-hidden="true"
            />

            <span
                className="
                    ink-result__art
                    ink-result__art--pavilion
                "
                aria-hidden="true"
            />

            {/* Result heading */}
            <header className="ink-result__hero">

                <div
                    className="ink-result__seal"
                    aria-hidden="true"
                >
                    <span className="ink-result__seal-character">
                        {sealCharacter}
                    </span>
                </div>

                {/* <p
                    className="ink-result__motto"
                    aria-hidden="true"
                >
                    Game Result
                </p> */}

                <h2 className="ink-result__title">
                    {result.title}
                </h2>

                <p className="ink-result__description">
                    {result.description}
                </p>


                {result.isForfeit && (
                    <span className="ink-result__forfeit">
                        Finished by Forfeit
                    </span>
                )}
            </header>

            {/* Final game details */}
            <div className="ink-result__body">
                <div className="ink-result__players">
                    <GameResultPlayerCard
                        game={game}
                        playerId={game.blackPlayerId}
                        color="black"
                        isWinner={blackWon}
                        isViewer={viewerUserId === game.blackPlayerId}
                        fallbackName={
                            blackMember?.displayName ||
                            blackMember?.userName
                        }
                        isGuest={
                            blackMember?.userName.startsWith('Guest-') ?? false
                        }

                    />

                    <div className="ink-result__score">

                        <strong className="ink-result__score-value">
                            {getMatchScore(game)}
                        </strong>

                    </div>

                    <GameResultPlayerCard
                        game={game}
                        playerId={game.whitePlayerId}
                        color="white"
                        isWinner={whiteWon}
                        isViewer={ viewerUserId === game.whitePlayerId}
                        fallbackName={
                            whiteMember?.displayName ||
                            whiteMember?.userName
                        }
                        isGuest={whiteMember?.userName.startsWith('Guest-') ?? false}
                    />
                </div>

                {/* Thin ink divider */}
                <div
                    className="ink-result__brush-divider"
                    aria-hidden="true"
                />

                {/* Real match statistics */}
                <div className="ink-result__statistics">
                    <div className="ink-result__stat">
                        <Grid3X3
                            size={19}
                            aria-hidden="true"
                        />

                        <span>Game Mode</span>


                        <strong>
                            {game.isCasual
                                ? 'Casual · Unranked'
                                : 'Standard 15×15'}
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

                <div
                    className="ink-result__brush-divider"
                    aria-hidden="true"
                />

                {/* Preserve all original navigation
                    and rematch permission checks. */}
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
