import { useState, type SubmitEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { Button, Modal } from '@/components/ui';
import { RoomVisibility, type CreateRoomRequest } from '@/types/api';
import { toApiError } from '@/lib/api/apiError';
import { queryKeys } from '@/lib/api/queryKeys';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { lobbyApi } from '../api/lobbyApi';


interface CreateRoomDialogProps {
    open: boolean;
    onClose: () => void;
}

export function CreateRoomDialog({
    open,
    onClose,
}: CreateRoomDialogProps) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const { user } = useAuth();

    const [name, setName] = useState('');

    const [visibility, setVisibility] =
        useState<RoomVisibility>(
            RoomVisibility.Public
        );

    const [allowSpectators, setAllowSpectators] =
        useState(true);

    const [password, setPassword] =
        useState('');

    const [error, setError] =
        useState<string | null>(null);

    const createRoom = useMutation({
        mutationFn: (request: CreateRoomRequest) =>
            lobbyApi.createRoom(request),

        onSuccess: async (room) => {
            await queryClient.invalidateQueries({
                queryKey: queryKeys.rooms.all,
            });

            if (user) {
                await queryClient.invalidateQueries({
                    queryKey: queryKeys.players.profile(
                        user.id
                    ),
                });
            }

            setName('');
            setPassword('');
            setError(null);

            onClose();

            navigate(`/rooms/${room.id}`);
        },
    });

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();
        setError(null);

        const normalizedName = name.trim();

        if (
            !normalizedName ||
            normalizedName.length > 100
        ) {
            setError(
                'Room name must contain 1–100 characters.'
            );

            return;
        }

        if (
            visibility === RoomVisibility.Private &&
            (
                password.length < 8 ||
                password.length > 128
            )
        ) {
            setError(
                'Private room password must contain 8–128 characters.'
            );

            return;
        }

        void createRoom.mutateAsync({
            name: normalizedName,
            visibility,
            allowSpectators,

            password:
                visibility === RoomVisibility.Private
                    ? password
                    : null,
        }).catch((reason: unknown) => {
            setError(toApiError(reason).message);
        });
    }

    return (
        <Modal
            open={open}
            title="Create a Game Room"
            description="Set up a two-player Gomoku room."
            onClose={() => {
                if (!createRoom.isPending) {
                    onClose();
                }
            }}
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                <div className="space-y-2">
                    <label
                        htmlFor="create-room-name"
                        className="ink-lobby__form-label block"
                    >
                        Room name
                    </label>

                    <input
                        id="create-room-name"
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                        }}
                        maxLength={100}
                        required
                        placeholder="My Gomoku Room"
                        className="ink-lobby__form-field"
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="room-visibility"
                        className="ink-lobby__form-label block"
                    >
                        Visibility
                    </label>

                    <select
                        id="room-visibility"
                        value={visibility}
                        onChange={(event) => {
                            setVisibility(
                                Number(
                                    event.target.value
                                ) as RoomVisibility
                            );
                        }}
                        className="ink-lobby__form-field"
                    >
                        <option value={RoomVisibility.Public}>
                            Public
                        </option>

                        <option value={RoomVisibility.Private}>
                            Private
                        </option>
                    </select>
                </div>

                {visibility === RoomVisibility.Private && (
                    <div className="space-y-2">
                        <label
                            htmlFor="create-room-password"
                            className="ink-lobby__form-label block"
                        >
                            Room password
                        </label>

                        <input
                            id="create-room-password"
                            type="password"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                            }}
                            minLength={8}
                            maxLength={128}
                            autoComplete="new-password"
                            className="ink-lobby__form-field"
                        />
                    </div>
                )}

                <label
                    className="
                        flex items-center gap-3
                        text-sm text-ink-panel-text
                    "
                >
                    <input
                        type="checkbox"
                        checked={allowSpectators}
                        onChange={(event) => {
                            setAllowSpectators(
                                event.target.checked
                            );
                        }}
                        className="ink-checkbox"
                    />

                    Allow spectators
                </label>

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
                        variant="outline"
                        disabled={createRoom.isPending}
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        isLoading={createRoom.isPending}
                    >
                        Create Room
                    </Button>
                </div>
            </form>
        </Modal>
    );
}