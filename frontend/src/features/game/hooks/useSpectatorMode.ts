import {
    GameStatus,
    RoomStatus,
    RoomVisibility,
    type GameDetails,
    type Guid,
    type RoomDetails,
} from '@/types/api';

export interface SpectatorModeState {
    isPlayer: boolean;
    isSpectator: boolean;
    canWatchLive: boolean;
    isHistoricalViewer: boolean;
}

export function getSpectatorMode(
    game: GameDetails | undefined,
    room: RoomDetails | undefined,
    viewerUserId: Guid | undefined
): SpectatorModeState {
    if (!game) {
        return {   
            isPlayer: false,
            isSpectator: false,
            canWatchLive: false,
            isHistoricalViewer: false,
        };
    }

    const isPlayer = Boolean(viewerUserId && (
        game.blackPlayerId === viewerUserId ||
        game.whitePlayerId === viewerUserId
    ));

    const isSpectator = !isPlayer;
    const canWatchLive = Boolean(
        isSpectator &&
        game.status === GameStatus.Active &&
        room?.status === RoomStatus.Playing &&
        room.gameId === game.gameId &&
        room.visibility === RoomVisibility.Public &&
        room.allowSpectators
    );

    const isHistoricalViewer = isSpectator && game.status === GameStatus.Finished;

    return {
        isPlayer,
        isSpectator,
        canWatchLive,
        isHistoricalViewer,
    };
}

export function useSpectatorMode(
    game: GameDetails | undefined,
    room: RoomDetails | undefined,
    viewerUserId: Guid | undefined
): SpectatorModeState {
    return getSpectatorMode(
        game,
        room,
        viewerUserId
    );
}