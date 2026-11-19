import { HubConnectionState } from '@microsoft/signalr';
import type { Guid } from '@/types/api';
import {
    connectGameHub,
    connectLobbyHub,
    getConnectionStatus,
    getHubConnection,
} from './connectionManager';

export type LobbyTarget =
    | { kind: 'lobby' }
    | { kind: 'room'; roomId: Guid }
    | null;

export type GameTarget =
    | { kind: 'game'; gameId: Guid }
    | { kind: 'spectator'; gameId: Guid }
    | null;

let desiredLobby: LobbyTarget = null;
let appliedLobby: LobbyTarget = null;

let desiredGame: GameTarget = null;
let appliedGame: GameTarget = null;

// serial queues prevent overlapping group transitions.
let lobbyQueue: Promise<void> = Promise.resolve();
let gameQueue: Promise<void> = Promise.resolve();

function sameLobbyTarget(first: LobbyTarget,second: LobbyTarget): boolean {
    if (first === null || second === null) {
        return first === second;
    }

    if (first.kind !== second.kind) {
        return false;
    }

    if (first.kind === 'room' && second.kind === 'room') {
        return first.roomId === second.roomId;
    }

    return true;
}

function sameGameTarget(first: GameTarget,second: GameTarget): boolean {
    if (first === null || second === null) {
        return first === second;
    }

    return (
        first.kind === second.kind &&
        first.gameId === second.gameId
    );
}

async function reconcileLobby(): Promise<void> {
    while (true) {
        // a disconnected hub has lost its groups.
        if (
            getConnectionStatus('lobby') !==
            HubConnectionState.Connected
        ) {
            appliedLobby = null;
        }

        const target = desiredLobby;

        if (sameLobbyTarget(appliedLobby, target)) {
            return;
        }

        // leave the previous group before joining another.

        if (appliedLobby) {
            const old = appliedLobby;
            const connection = getHubConnection('lobby');

            try {
                if (old.kind === 'room') {
                    await connection.invoke(
                        'LeaveRoom',
                        old.roomId
                    );
                } else {
                    await connection.invoke('LeaveLobby');
                }
            } catch (reason) {

                console.warn(
                    'Previous lobby subscription could not be released.',
                    reason
                );
            }

            appliedLobby = null;
            continue;
        }


        if (!target) {
            return;
        }

        const connection = await connectLobbyHub();

        // route might changed during connection.
        if (!sameLobbyTarget(target, desiredLobby)) {
            continue;
        }

        if (target.kind === 'room') {
            await connection.invoke(
                'JoinRoom',
                target.roomId
            );
        } else {
            await connection.invoke('JoinLobby');
        }

        appliedLobby = target;
    }
}

async function reconcileGame(): Promise<void> {
    while (true) {
        if (
            getConnectionStatus('game') !==
            HubConnectionState.Connected
        ) {
            appliedGame = null;
        }

        const target = desiredGame;

        if (sameGameTarget(appliedGame, target)) {
            return;
        }

        if (appliedGame) {
            const old = appliedGame;
            const connection = getHubConnection('game');

            if (old.kind === 'spectator') {
                await connection.invoke(
                    'LeaveSpectator',
                    old.gameId
                );
            } else {
                await connection.invoke(
                    'LeaveGame',
                    old.gameId
                );
            }

            appliedGame = null;
            continue;
        }

        if (!target) {
            return;
        }

        const connection = await connectGameHub();

        if (!sameGameTarget(target, desiredGame)) {
            continue;
        }


        if (target.kind === 'spectator') {
            await connection.invoke(
                'JoinAsSpectator',
                target.gameId
            );
        } else {
            await connection.invoke(
                'JoinGame',
                target.gameId
            );
        }

        appliedGame = target;

        if (import.meta.env.DEV) {
            console.debug(
                '[GameHub] Joined game subscription',
                target
            );
        }

    }
}

function queueLobbyReconciliation(): Promise<void> {
    const current = lobbyQueue
        .catch(() => undefined)
        .then(reconcileLobby);

    // keep queue usable after an invocation fails.
    lobbyQueue = current.catch(() => undefined);

    return current;
}

function queueGameReconciliation(): Promise<void> {
    const current = gameQueue
        .catch(() => undefined)
        .then(reconcileGame);

    gameQueue = current.catch(() => undefined);

    return current;
}

export function setLobbyTarget(
    target: LobbyTarget
): Promise<void> {
    desiredLobby = target;
    return queueLobbyReconciliation();
}

export function setGameTarget(
    target: GameTarget
): Promise<void> {
    desiredGame = target;
    return queueGameReconciliation();
}

export function getLobbyTarget(): LobbyTarget {
    return desiredLobby;
}

export function getGameTarget(): GameTarget {
    return desiredGame;
}


export function replayLobbySubscription():Promise<void> {
    appliedLobby = null;
    return queueLobbyReconciliation();
}

export function replayGameSubscription():
    Promise<void> {
    appliedGame = null;
    return queueGameReconciliation();
}


export function retryLobbySubscription():
    Promise<void> {
    return replayLobbySubscription();
}

export function retryGameSubscription():
    Promise<void> {
    return replayGameSubscription();
}

export function resetSubscriptionIntents(): void {
    desiredLobby = null;
    appliedLobby = null;

    desiredGame = null;
    appliedGame = null;
}
