import { describe, expect, it } from 'vitest';

import {
    GameStatus,
    RoomStatus,
    RoomVisibility,
    type GameDetails,
    type RoomDetails,
} from '@/types/api';

import { getSpectatorMode } from './useSpectatorMode';

const game: GameDetails = {
    gameId: 'game-001',
    roomId: 'room-001',
    blackPlayerId: 'player-black',
    whitePlayerId: 'player-white',
    currentTurnUserId: 'player-black',
    status: GameStatus.Active,
    result: null,
    winnerUserId: null,
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: null,
    lastMoveNumber: 0,
    moves: [],
    pendingDrawOfferedByUserId: null,
    pendingDrawOfferedAt: null,
};

const room: RoomDetails = {
    id: 'room-001',
    name: 'Public Test Room',
    hostUserId: 'player-black',
    visibility: RoomVisibility.Public,
    status: RoomStatus.Playing,
    allowSpectators: true,
    hasPassword: false,
    playerCount: 2,
    maxPlayers: 2,
    players: [],
    gameId: 'game-001',
    createdAt: '2026-11-19T11:50:00Z',
    startedAt: '2026-11-19T12:00:00Z',
    finishedAt: null,
    closedAt: null,
    spectatorCount: 0,
    isQuickMatch: false,
};

describe('getSpectatorMode', () => {
    it('recognizes the black player as a participant', () => {
        const result = getSpectatorMode(
            game,
            room,
            'player-black'
        );

        expect(result.isPlayer).toBe(true);
        expect(result.isSpectator).toBe(false);
        expect(result.canWatchLive).toBe(false);
    });

    it('recognizes the white player as a participant', () => {
        const result = getSpectatorMode(
            game,
            room,
            'player-white'
        );

        expect(result.isPlayer).toBe(true);
        expect(result.isSpectator).toBe(false);
    });

    it('permits a non-player to watch a public active game', () => {
        const result = getSpectatorMode(
            game,
            room,
            'third-player'
        );

        expect(result.isPlayer).toBe(false);
        expect(result.isSpectator).toBe(true);
        expect(result.canWatchLive).toBe(true);
    });

    it('does not permit live spectating in private rooms', () => {
        const result = getSpectatorMode(
            game,
            {
                ...room,
                visibility: RoomVisibility.Private,
            },
            'third-player'
        );

        expect(result.canWatchLive).toBe(false);
    });

    it('respects disabled spectators', () => {
        const result = getSpectatorMode(
            game,
            {
                ...room,
                allowSpectators: false,
            },
            'third-player'
        );

        expect(result.canWatchLive).toBe(false);
    });

    it('requires the room to be playing the requested game', () => {
        const result = getSpectatorMode(
            game,
            {
                ...room,
                gameId: 'another-game',
            },
            'third-player'
        );

        expect(result.canWatchLive).toBe(false);
    });

    it('allows historical viewing without a live subscription', () => {
        const result = getSpectatorMode(
            {
                ...game,
                status: GameStatus.Finished,
                currentTurnUserId: null,
                finishedAt: '2026-11-19T12:10:00Z',
            },
            {
                ...room,
                status: RoomStatus.Finished,
            },
            'third-player'
        );

        expect(result.isSpectator).toBe(true);
        expect(result.canWatchLive).toBe(false);
        expect(result.isHistoricalViewer).toBe(true);
    });

    it('does not declare spectator mode before game data loads', () => {
        const result = getSpectatorMode(
            undefined,
            undefined,
            'third-player'
        );

        expect(result.isSpectator).toBe(false);
        expect(result.canWatchLive).toBe(false);
    });
});