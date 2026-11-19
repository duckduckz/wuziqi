import { useEffect, useState } from 'react';

import { Link, useLocation, useNavigate, useParams } from 'react-router';

import { Button, ErrorState, Panel, Spinner } from '@/components/ui';
import { GameStatus, RoomStatus } from '@/types/api';
import { useAuth } from '@/features/auth/hooks/useAuth';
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
import { useGame } from '@/features/game/hooks/useGame';
import { GameResultModal } from '@/features/game/components/GameResultModal';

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

    const [settingsOpen, setSettingsOpen] = useState(false);
    const [leaveOpen, setLeaveOpen] = useState(false);

    const roomQuery = useRoom(roomId);

    const startGame = useStartGame(roomId ?? '');
    const leaveRoom = useLeaveRoom(roomId ?? '');

    const completedGameQuery = useGame(justFinishedGameId);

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

    // recover correctly after refresh or missed events.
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
            <ErrorState
                title="Invalid Room"
                message="Room ID is missing."
            />
        );
    }

    if (roomQuery.isPending) {
        return (
            <div className="flex min-h-96 items-center justify-center">
                <Spinner
                    size="lg"
                    label="Loading room"
                />
            </div>
        );
    }

    if (roomQuery.isError || !room) {
        return (
            <div className="space-y-5">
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
                    className="text-sm text-cyan-300 hover:underline"
                >
                    Back to Lobby
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-6">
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

            {isPostGame && (
                <Panel tone="glow">
                    <div className="space-y-2 text-center">
                        <h2 className="text-xl font-bold text-emerald-300">
                            Match Complete
                        </h2>

                        <p className="text-sm text-slate-200">
                            This room is still open.
                            You can chat, stay for another match,
                            or invite a new opponent.
                        </p>
                    </div>
                </Panel>
            )}

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="min-w-0 space-y-6">
                    <RoomPlayers room={room} />

                    {isMember && isBetweenMatches && (
                        <div className="space-y-3">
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
                                    className="text-center text-sm text-rose-300"
                                >
                                    {toApiError(startGame.error).message}
                                </p>
                            )}
                        </div>
                    )}

                    {!isMember && (
                        <Panel>
                            <p className="text-center text-sm text-slate-300">
                                You are viewing this room but are not
                                currently occupying a player slot.
                            </p>
                        </Panel>
                    )}

                    {isPostGame && room.gameId ? (
                        <PostGamePanel
                            gameId={room.gameId}
                        />
                    ) : (
                        <RoomWaitingBoard />
                    )}
                </div>

                <aside className="min-w-0 space-y-4">
                    <RoomInfoPanel room={room} />

                    {canInvite && (
                        <InviteFriendsPanel room={room} />
                    )}

                    {isHost && isBetweenMatches && !hasAvailableSlot && (
                        <Panel title="Player Slots">
                            <p className="text-sm text-emerald-300">
                                Both player slots are occupied.
                                You can start the next match.
                            </p>
                        </Panel>
                    )}

                    {isMember && (
                        <RoomChat
                            roomId={room.id}
                            canSend={isBetweenMatches}
                        />
                    )}

                    {!isMember && (
                        <Button
                            variant="outline"
                            fullWidth
                            onClick={() => {
                                navigate('/lobby');
                            }}
                        >
                            Return to Lobby
                        </Button>
                    )}
                </aside>
            </div>

            {settingsOpen && isHost && isBetweenMatches && (
                <RoomSettingsModal
                    room={room}
                    onClose={() => {
                        setSettingsOpen(false);
                    }}
                />
            )}

            <LeaveRoomDialog
                open={leaveOpen}
                roomStatus={room.status}
                isHost={isHost}
                isLeaving={leaveRoom.isPending}
                error={
                    leaveRoom.isError
                        ? toApiError(leaveRoom.error).message
                        : null
                }
                onClose={() => {
                    setLeaveOpen(false);
                }}
                onConfirm={() => leaveRoom.mutateAsync()}
            />


            {justFinishedGameId &&
                room.status === RoomStatus.Finished &&
                completedGameQuery.data?.status === GameStatus.Finished && (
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