import { useQuery } from '@tanstack/react-query';
import {
    CalendarDays,
    Clock3,
    Grid3X3,
    Trophy,
} from 'lucide-react';

import { Avatar } from '@/components/ui';
import { type GameDetails, type Guid, type RoomDetails } from '@/types/api';
import { playersApi } from '@/lib/api/playerApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { getGameResultPresentation } from '../utils/gameResultPresentation';
import { RatingChangeDisplay } from './RatingChangeDisplay';
import { PostGameActions } from './PostGameActions';

interface GameResultScreenProps {
    game: GameDetails;
    room?: RoomDetails;
    viewerUserId?: Guid;
    showViewGame?: boolean;
}

function formatDuration(startedAt: string, finishedAt: string | null): string {
    if (!finishedAt) {
        return 'Unavailable';
    }

    const duration = Math.max(
        0,
        Date.parse(finishedAt) - Date.parse(startedAt)
    );

    const minutes = Math.floor(duration / 60_000);
    const seconds = Math.floor((duration % 60_000) / 1_000);

    return `${minutes}m ${seconds}s`;
}

export function GameResultScreen({
    game,
    room,
    viewerUserId,
    showViewGame = true,
}: GameResultScreenProps) {
    const result = getGameResultPresentation(
        game,
        viewerUserId
    );

    const blackQuery = useQuery({
        queryKey: queryKeys.players.profile(
            game.blackPlayerId
        ),
        queryFn: ({ signal }) =>
            playersApi.getById(game.blackPlayerId, signal),
        staleTime: 60_000,
    });

    const whiteQuery = useQuery({
        queryKey: queryKeys.players.profile(
            game.whitePlayerId
        ),
        queryFn: ({ signal }) =>
            playersApi.getById(game.whitePlayerId, signal),
        staleTime: 60_000,
    });

    const black = blackQuery.data;
    const white = whiteQuery.data;

    const blackName =
        black?.displayName ||
        black?.userName ||
        game.blackPlayerId.slice(0, 8);

    const whiteName =
        white?.displayName ||
        white?.userName ||
        game.whitePlayerId.slice(0, 8);

    const headingColor =
        result.kind === 'victory'
            ? 'text-emerald-300'
            : result.kind === 'defeat'
                ? 'text-rose-300'
                : 'text-cyan-200';

    return (
        <section
            aria-label="Game result"
            className="
                overflow-hidden rounded-2xl
                border border-cyan-400/50
                bg-[#081b3b]/95
                shadow-[0_0_30px_rgba(0,220,245,0.16)]
            "
        >
            <div
                className="
                    relative overflow-hidden
                    bg-gradient-to-br
                    from-[#071331] via-[#102958] to-[#211848]
                    px-5 py-6 text-center
                "
            >
                <img
                    src={result.decoration}
                    alt=""
                    className="
                        mx-auto h-40 w-full
                        max-w-xl object-contain
                    "
                />

                <h2
                    className={`
                        mt-3 text-3xl font-black
                        tracking-wide sm:text-4xl
                        ${headingColor}
                    `}
                >
                    {result.title}
                </h2>

                <p className="mt-2 text-sm text-slate-200">
                    {result.description}
                </p>

                {result.isForfeit && (
                    <span
                        className="
                            mt-3 inline-block rounded-full
                            border border-amber-400/40
                            bg-amber-400/10 px-3 py-1
                            text-xs font-semibold text-amber-200
                        "
                    >
                        Finished by Forfeit
                    </span>
                )}
            </div>

            <div className="space-y-5 p-4 sm:p-6">
                <div
                    className="
                        grid grid-cols-[1fr_auto_1fr]
                        items-center gap-3
                    "
                >
                    <div className="min-w-0 text-center">
                        <Avatar
                            name={blackName}
                            src={black?.avatarUrl}
                            size="lg"
                            className="mx-auto"
                        />

                        <p className="mt-2 truncate font-bold text-white">
                            {blackName}
                        </p>

                        <p className="text-xs text-slate-300">
                            Black
                        </p>

                        {game.winnerUserId === game.blackPlayerId && (
                            <p className="mt-1 text-xs font-bold text-amber-300">
                                Winner
                            </p>
                        )}
                    </div>

                    <span className="text-xl font-black text-cyan-300">
                        VS
                    </span>

                    <div className="min-w-0 text-center">
                        <Avatar
                            name={whiteName}
                            src={white?.avatarUrl}
                            size="lg"
                            className="mx-auto"
                        />

                        <p className="mt-2 truncate font-bold text-white">
                            {whiteName}
                        </p>

                        <p className="text-xs text-slate-300">
                            White
                        </p>

                        {game.winnerUserId === game.whitePlayerId && (
                            <p className="mt-1 text-xs font-bold text-amber-300">
                                Winner
                            </p>
                        )}
                    </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="space-y-2">
                        <p className="text-center text-xs text-slate-300">
                            Black Player Rating
                        </p>

                        <RatingChangeDisplay
                            game={game}
                            playerId={game.blackPlayerId}
                        />
                    </div>

                    <div className="space-y-2">
                        <p className="text-center text-xs text-slate-300">
                            White Player Rating
                        </p>

                        <RatingChangeDisplay
                            game={game}
                            playerId={game.whitePlayerId}
                        />
                    </div>
                </div>

                <div
                    className="
                        grid grid-cols-2 gap-3
                        rounded-xl border border-white/10
                        bg-slate-950/40 p-4
                        sm:grid-cols-4
                    "
                >
                    <div className="text-center">
                        <Grid3X3
                            size={18}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-1 text-xs text-slate-400">
                            Game Mode
                        </p>

                        <p className="text-sm font-bold text-white">
                            15×15
                        </p>
                    </div>

                    <div className="text-center">
                        <Clock3
                            size={18}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-1 text-xs text-slate-400">
                            Duration
                        </p>

                        <p className="text-sm font-bold text-white">
                            {formatDuration(
                                game.startedAt,
                                game.finishedAt
                            )}
                        </p>
                    </div>

                    <div className="text-center">
                        <Trophy
                            size={18}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-1 text-xs text-slate-400">
                            Total Moves
                        </p>

                        <p className="text-sm font-bold text-white">
                            {game.lastMoveNumber}
                        </p>
                    </div>

                    <div className="text-center">
                        <CalendarDays
                            size={18}
                            className="mx-auto text-cyan-300"
                        />

                        <p className="mt-1 text-xs text-slate-400">
                            Finished
                        </p>

                        <p className="text-sm font-bold text-white">
                            {game.finishedAt
                                ? new Date(
                                    game.finishedAt
                                ).toLocaleDateString()
                                : 'Unavailable'}
                        </p>
                    </div>
                </div>

                <PostGameActions
                    game={game}
                    room={room}
                    viewerUserId={viewerUserId}
                    showViewGame={showViewGame}
                />
            </div>
        </section>
    );
}