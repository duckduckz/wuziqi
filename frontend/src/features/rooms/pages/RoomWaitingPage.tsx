import {
    useEffect,
    useState,
} from 'react';

import {
    Link,
    useNavigate,
    useParams,
} from 'react-router';

import {
    Button,
    ErrorState,
    Panel,
    Spinner,
} from '@/components/ui';

import { RoomStatus } from '@/types/api';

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

export function RoomWaitingPage() {
    const { roomId } = useParams<'roomId'>();

    const navigate = useNavigate();
    const { user } = useAuth();

    const [settingsOpen, setSettingsOpen] = useState(false);
    const [leaveOpen, setLeaveOpen] = useState(false);

    const roomQuery = useRoom(roomId);

    const startGame = useStartGame(roomId ?? '');
    const leaveRoom = useLeaveRoom(roomId ?? '');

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

    // fallback navigation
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
                title="Invalid room"
                message="The room ID is missing."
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
                    title="Unable to open room"
                    message={
                        roomQuery.error
                            ? toApiError(roomQuery.error).message
                            : 'Room was not found.'
                    }
                    onRetry={() => {
                        void roomQuery.refetch();
                    }}
                />

                <Link
                    to="/lobby"
                    className="inline-flex text-sm text-cyan-300 hover:underline"
                >
                    Back to Lobby
                </Link>
            </div>
        );
    }

    const isWaiting = room.status === RoomStatus.Waiting;

    const canInvite =
        isHost &&
        isWaiting &&
        room.playerCount < room.maxPlayers;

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

            <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="min-w-0 space-y-7">
                    <RoomPlayers room={room} />

                    {isMember && isWaiting && (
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
                                You are viewing this room, but you are not an active player.
                            </p>
                        </Panel>
                    )}

                    {room.status === RoomStatus.Finished && (
                        <Panel>
                            <div className="space-y-3 text-center">
                                <p className="text-sm text-slate-200">
                                    This match has finished.
                                </p>

                                {room.gameId && (
                                    <Link
                                        to={`/games/${room.gameId}`}
                                        className="text-sm font-semibold text-cyan-300 hover:underline"
                                    >
                                        View Game
                                    </Link>
                                )}
                            </div>
                        </Panel>
                    )}

                    <RoomWaitingBoard />
                </div>

                <aside className="min-w-0 space-y-4">
                    <RoomInfoPanel room={room} />

                    {canInvite && (
                        <InviteFriendsPanel room={room} />
                    )}

                    {isHost && isWaiting && !canInvite && (
                        <Panel title="Player Slots">
                            <p className="text-sm text-emerald-300">
                                Both player slots are occupied.
                            </p>
                        </Panel>
                    )}

                    {isMember && (
                        <RoomChat
                            roomId={room.id}
                            canSend={isWaiting}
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

            {settingsOpen && isHost && isWaiting && (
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
        </div>
    );
}
