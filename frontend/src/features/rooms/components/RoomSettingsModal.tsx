import { useState, type SubmitEvent } from 'react';

import {
    useMutation,
    useQueryClient,
} from '@tanstack/react-query';

import { Button, Modal } from '@/components/ui';

import {
    RoomVisibility,
    type RoomDetails,
} from '@/types/api';

import { roomsApi } from '@/lib/api/roomsApi';
import { queryKeys } from '@/lib/api/queryKeys';
import { toApiError } from '@/lib/api/apiError';

import { roomSettingsSchema } from '../schemas/roomSchema';

interface RoomSettingsModalProps {
    room: RoomDetails;
    onClose: () => void;
}

export function RoomSettingsModal({
    room,
    onClose,
}: RoomSettingsModalProps) {
    const queryClient = useQueryClient();

    const [name, setName] = useState(room.name);

    const [visibility, setVisibility] = useState(
        room.visibility
    );

    const [allowSpectators, setAllowSpectators] = useState(
        room.allowSpectators
    );

    const [password, setPassword] = useState('');

    const [error, setError] = useState<string | null>(null);

    const updateSettings = useMutation({
        mutationFn: roomsApi.updateSettings.bind(
            null,
            room.id
        ),

        onSuccess: async (updatedRoom) => {
            queryClient.setQueryData(
                queryKeys.rooms.detail(room.id),
                updatedRoom
            );

            await queryClient.invalidateQueries({
                queryKey: queryKeys.rooms.all,
            });

            onClose();
        },
    });

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);

        const result = roomSettingsSchema.safeParse({
            name,
            visibility,
            allowSpectators,
            password:
                visibility === RoomVisibility.Private
                    ? password
                    : null,
        });

        if (!result.success) {
            setError(
                result.error.issues[0]?.message ??
                'Invalid room settings.'
            );

            return;
        }

        updateSettings.mutate(result.data, {
            onError: (reason: unknown) => {
                setError(toApiError(reason).message);
            },
        });
    }

    return (
        <Modal
            open
            title="Room Settings"
            description="Only the host can change room settings between matches."
            onClose={() => {
                if (!updateSettings.isPending) {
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
                        htmlFor="settings-room-name"
                        className="ink-room__form-label"
                    >
                        Room Name
                    </label>

                    <input
                        id="settings-room-name"
                        value={name}
                        onChange={(event) => {
                            setName(event.target.value);
                        }}
                        maxLength={100}
                        required
                        className="
                            min-h-11 w-full rounded-xl
                            border border-cyan-400/30
                            bg-slate-950/70 px-4 text-white
                        "
                    />
                </div>

                <div className="space-y-2">
                    <label
                        htmlFor="settings-visibility"
                        className="ink-room__form-label"
                    >
                        Visibility
                    </label>

                    <select
                        id="settings-visibility"
                        value={visibility}
                        onChange={(event) => {
                            setVisibility(
                                Number(event.target.value) as RoomVisibility
                            );
                        }}
                        className="
                            min-h-11 w-full rounded-xl
                            border border-cyan-400/30
                            bg-slate-950/70 px-4 text-white
                        "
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
                            htmlFor="settings-password"
                            className="ink-room__form-label"
                        >
                            Room Password
                        </label>

                        <input
                            id="settings-password"
                            type="password"
                            value={password}
                            onChange={(event) => {
                                setPassword(event.target.value);
                            }}
                            minLength={8}
                            maxLength={128}
                            required
                            autoComplete="new-password"
                            placeholder="Enter password to save settings"
                            className="
                                min-h-11 w-full rounded-xl
                                border border-cyan-400/30
                                bg-slate-950/70 px-4 text-white
                            "
                        />

                        <p className="ink-room__form-hint">
                            Saving private-room settings requires entering a password again.
                        </p>
                    </div>
                )}

                <label className="flex items-center gap-3 text-sm text-ink-panel-text">
                    <input
                        type="checkbox"
                        checked={allowSpectators}
                        onChange={(event) => {
                            setAllowSpectators(event.target.checked);
                        }}
                        className="ink-checkbox"
                    />

                    Allow Spectators
                </label>

                {error && (
                    <p
                        role="alert"
                        className="ink-room__error"
                    >
                        {error}
                    </p>
                )}

                <div className="ink-room__form-actions">
                    <Button
                        variant="outline"
                        disabled={updateSettings.isPending}
                        onClick={onClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        isLoading={updateSettings.isPending}
                    >
                        Save Changes
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
