import { useState, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { Button, Modal } from '@/components/ui';
import type { RoomListItem } from '@/types/api';
import { toApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/api/queryKeys';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { lobbyApi } from '../api/lobbyApi';

interface JoinRoomDialogProps {
    room: RoomListItem | null;
    onClose: () => void;
}

export function JoinRoomDialog({
    room,
    onClose,
}: JoinRoomDialogProps) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const joinRoom = useMutation({
        mutationFn: (input: {
            roomId: string;
            password?: string;
        }) =>
            lobbyApi.joinRoom(input.roomId, {
                password: input.password ?? null,
            }),

        onSuccess: async (joinedRoom) => {
            await queryClient.invalidateQueries({
                queryKey: queryKeys.rooms.all,
            });

            if (user) {
                await queryClient.invalidateQueries({
                    queryKey: queryKeys.players.profile(user.id),
                });
            }

            setPassword('');
            setError(null);
            onClose();

            navigate(`/rooms/${joinedRoom.id}`);
        },
    });

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!room) {
            return;
        }

        setError(null);

        void joinRoom.mutateAsync({
            roomId: room.roomId,
            password: room.hasPassword
                ? password
                : undefined,
        }).catch((reason: unknown) => {
            setError(toApiError(reason).message);
        });
    }

    return (
        <Modal
            open={Boolean(room)}
            title={room ? `Join ${room.name}` : 'Join Room'}
            description="Join this multiplayer Gomoku room."
            onClose={() => {
                if (!joinRoom.isPending) {
                    setPassword('');
                    setError(null);
                    onClose();
                }
            }}
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                <p className="text-sm text-slate-300">
                    {room?.playerCount ?? 0}/
                    {room?.maxPlayers ?? 2} players
                </p>

                {room?.hasPassword && (
                    <div className="space-y-2">
                        <label
                            htmlFor="join-room-password"
                            className="block text-sm font-semibold text-white"
                        >
                            Room password
                        </label>

                        <input
                            id="join-room-password"
                            type="password"
                            autoComplete="off"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                            className="
                                min-h-11 w-full rounded-xl
                                border border-cyan-400/30
                                bg-slate-950/70 px-4 text-white
                            "
                        />
                    </div>
                )}

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-rose-300"
                    >
                        {error}
                    </p>
                )}

                <div className="flex justify-end gap-3">
                    <Button
                        variant="outline"
                        disabled={joinRoom.isPending}
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        isLoading={joinRoom.isPending}
                    >
                        Join Room
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
