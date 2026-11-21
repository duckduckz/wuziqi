import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router';

import { ErrorState, Spinner, InkDivider } from '@/components/ui';
import { GameStatus, RoomStatus } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useGame } from '@/features/game/hooks/useGame';
import { GameResultModal } from '@/features/game/components/GameResultModal';

import { toApiError } from '@/lib/api/apiError';

import { useRoom } from '../hooks/useRoom';
import { useStartGame } from '../hooks/useStartGame';
import { useLeaveRoom } from '../hooks/useLeaveRoom';
import { useRoomSubscription } from '../hooks/useRoomSubscription';

import { RoomHeader } from '../components/RoomHeader';
import { RoomInfoPanel } from '../components/RoomInfoPanel';
import { RoomPlayers } from '../components/RoomPlayers';
import { RoomWaitingBoard } from '../components/RoomWaitingBoard';
import { StartGameButton } from '../components/StartGameButton';
import { InviteFriendsPanel } from '../components/InviteFriendsPanel';
import { RoomChat } from '../components/RoomChat';
import { RoomSettingsModal } from '../components/RoomSettingsModal';
import { LeaveRoomDialog } from '../components/LeaveRoomDialog';
import { PostGamePanel } from '../components/PostGamePanel';

export function RoomWaitingPage() {
    const { roomId } = useParams<'roomId'>();

    const navigate = useNavigate();
    const location = useLocation();

    const navigationState = location.state as {
        justFinishedGameId?: string;
    } | null;

    const justFinishedGameId =
        navigationState?.justFinishedGameId;

    const { user } = useAuth();

    const [settingsOpen, setSettingsOpen] =
        useState(false);

    const [leaveOpen, setLeaveOpen] =
        useState(false);

    const roomQuery = useRoom(roomId);

    const startGame = useStartGame(roomId ?? '');
    const leaveRoom = useLeaveRoom(roomId ?? '');

    const completedGameQuery = useGame(
        justFinishedGameId
    );

    useRoomSubscription(roomId);

    const room = roomQuery.data;

    const isHost = Boolean(
        room &&
        user &&
        room.hostUserId === user.id
    );

    const isMember = Boolean(
        room?.players.some(
            (player) => player.userId === user?.id
        )
    );

    const isWaiting =
        room?.status === RoomStatus.Waiting;

    const isPostGame =
        room?.status === RoomStatus.Finished;

    const isBetweenMatches =
        isWaiting || isPostGame;

    const hasAvailableSlot = Boolean(
        room &&
        room.playerCount < room.maxPlayers
    );

    const canInvite =
        isHost &&
        isBetweenMatches &&
        hasAvailableSlot;

    useEffect(() => {
        if (!room) {
            return;
        }

        if (room.status === RoomStatus.Closed) {
            navigate('/lobby', {
                replace: true,
            });

            return;
        }

        if (
            isMember &&
            room.status === RoomStatus.Playing &&
            room.gameId
        ) {
            navigate(`/games/${room.gameId}`, {
                replace: true,
            });
        }
    }, [room, isMember, navigate]);

    if (!roomId) {
        return (
            <div className="ink-ui ink-room">
                <ErrorState
                    title="Invalid Room"
                    message="Room ID is missing."
                />
            </div>
        );
    }

    if (roomQuery.isPending) {
        return (
            <div className="ink-ui ink-room ink-room__loading">
                <Spinner
                    size="lg"
                    label="Loading room"
                />
            </div>
        );
    }

    if (roomQuery.isError || !room) {
        return (
            <div className="ink-ui ink-room space-y-5">
                <ErrorState
                    title="Unable to Load Room"
                    message={
                        roomQuery.error
                            ? toApiError(roomQuery.error).message
                            : 'Room not found.'
                    }
                    onRetry={() => {
                        void roomQuery.refetch();
                    }}
                />

                <Link
                    to="/lobby"
                    className="ink-room__text-link"
                >
                    Back to Lobby
                </Link>
            </div>
        );
    }

    return (
        <div
            className="ink-ui ink-room"
            data-ink-theme="light"
        >
            {/* room heading and actions */}
            <RoomHeader
                room={room}
                isHost={isHost}
                onOpenSettings={() => {
                    setSettingsOpen(true);
                }}
                onLeave={() => {
                    setLeaveOpen(true);
                }}
            />

            {/* main room layout */}
            <div className="ink-room__layout">
                <section
                    className="ink-room__game-area"
                    aria-label="Room players and board"
                >
                    {/* Player seats */}
                    <RoomPlayers room={room} />

                    {/* Host start / rematch controls */}
                    {isMember && isBetweenMatches && (
                        <div className="ink-room__start-area">
                            <StartGameButton
                                room={room}
                                isHost={isHost}
                                isStarting={startGame.isPending}
                                onStart={() => {
                                    startGame.mutate();
                                }}
                            />

                            {startGame.isError && (
                                <p
                                    role="alert"
                                    className="ink-room__error"
                                >
                                    {toApiError(
                                        startGame.error
                                    ).message}
                                </p>
                            )}
                        </div>
                    )}

                    {!isMember && (
                        <p className="ink-room__observer-note">
                            You are viewing this room without
                            occupying a player slot.
                        </p>
                    )}

                    {/* Read-only waiting board or previous match */}
                    {isPostGame && room.gameId ? (
                        <PostGamePanel
                            gameId={room.gameId}
                        />
                    ) : (
                        <RoomWaitingBoard />
                    )}

                    <div className="ink-room__board-footer">
                        <InkDivider variant="diamond" />

                        <p>
                            {isPostGame
                                ? 'Ready for another match'
                                : isWaiting
                                    ? 'Waiting for the match to start'
                                    : 'Match in progress'}
                        </p>
                    </div>
                </section>

                {/* Right-side informational sections */}
                <aside
                    className="ink-room__sidebar"
                    aria-label="Room information and communication"
                >
                    <RoomInfoPanel room={room} />

                    {canInvite && (
                        <>
                            <InkDivider variant="diamond" />

                            <InviteFriendsPanel room={room} />
                        </>
                    )}

                    {isHost &&
                        isBetweenMatches &&
                        !hasAvailableSlot && (
                            <p className="ink-room__hint">
                                Both player slots are occupied.
                                You can start the next match.
                            </p>
                        )}

                    {isMember && (
                        <>
                            <InkDivider variant="diamond" />

                            <RoomChat
                                roomId={room.id}
                                canSend={isBetweenMatches}
                            />
                        </>
                    )}

                    {!isMember && (
                        <Link
                            to="/lobby"
                            className="ink-room__text-link"
                        >
                            Return to Lobby
                        </Link>
                    )}
                </aside>
            </div>

            {/* Existing room settings mutation */}
            {settingsOpen &&
                isHost &&
                isBetweenMatches && (
                    <RoomSettingsModal
                        room={room}
                        onClose={() => {
                            setSettingsOpen(false);
                        }}
                    />
                )}

            {/* Existing leave-room mutation */}
            <LeaveRoomDialog
                open={leaveOpen}
                roomStatus={room.status}
                isHost={isHost}
                isLeaving={leaveRoom.isPending}
                error={
                    leaveRoom.isError
                        ? toApiError(
                            leaveRoom.error
                        ).message
                        : null
                }
                onClose={() => {
                    setLeaveOpen(false);
                }}
                onConfirm={() =>
                    leaveRoom.mutateAsync()
                }
            />

            {/* Existing game result modal */}
            {justFinishedGameId &&
                room.status === RoomStatus.Finished &&
                completedGameQuery.data?.status ===
                    GameStatus.Finished && (
                    <GameResultModal
                        open
                        game={completedGameQuery.data}
                        room={room}
                        viewerUserId={user?.id}
                        onClose={() => {
                            navigate(`/rooms/${roomId}`, {
                                replace: true,
                                state: null,
                            });
                        }}
                    />
                )}
        </div>
    );
}
