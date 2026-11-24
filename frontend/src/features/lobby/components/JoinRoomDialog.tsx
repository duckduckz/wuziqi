import { useState, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { Button, Modal } from '@/components/ui';
import type { RoomListItem } from '@/types/api';

import { toApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/api/queryKeys';

import { ensureGuestSession } from '@/features/auth/lib/ensureGuestSession';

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

    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);

    const joinRoom = useMutation({
        mutationFn: async (input: {
            roomId: string;
            password?: string;
        }) => {

            await ensureGuestSession();

            return lobbyApi.joinRoom(
                input.roomId,
                {
                    password: input.password ?? null,
                }
            );
        },

        onSuccess: async (joinedRoom) => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: queryKeys.rooms.all,
                }),

                queryClient.invalidateQueries({
                    queryKey: ['guest', 'current-room'],
                }),
            ]);

            setPassword('');
            setError(null);
            onClose();

            navigate(`/rooms/${joinedRoom.id}`);
        },
    });

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        if (!room || joinRoom.isPending) {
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
                <p className="text-sm text-ink-panel-muted">
                    {room?.playerCount ?? 0}/
                    {room?.maxPlayers ?? 2} players
                </p>

                {room?.hasPassword && (
                    <div className="space-y-2">
                        <label
                            htmlFor="join-room-password"
                            className="ink-lobby__form-label block"
                        >
                            Room password
                        </label>

                        <input
                            id="join-room-password"
                            type="password"
                            autoComplete="off"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                            }}
                            required
                            className="ink-lobby__form-field"
                        />
                    </div>
                )}

                {error && (
                    <p
                        role="alert"
                        className="text-sm text-ink-red"
                    >
                        {error}
                    </p>
                )}

                <div
                    className="
                        flex justify-end gap-3
                        border-t border-ink-panel-border
                        pt-4
                    "
                >
                    <Button
                        type="button"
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
