import {
    useState,
    type SubmitEvent,
} from 'react';

import { useMutation } from '@tanstack/react-query';

import { toast } from 'sonner';

import {
    Button,
    Modal,
} from '@/components/ui';

import type { Guid } from '@/types/api';

import { toApiError } from '@/lib/api/apiError';

import { reportsApi } from '../api/reportsApi';

interface ReportPlayerDialogProps {
    open: boolean;
    userId: Guid;
    displayName: string;
    onClose: () => void;
}

const MAX_REASON_LENGTH = 1000;

export function ReportPlayerDialog({
    open,
    userId,
    displayName,
    onClose,
}: ReportPlayerDialogProps) {
    const [reason, setReason] =
        useState('');

    const [validationError, setValidationError] =
        useState<string | null>(null);

    const reportPlayer = useMutation({
        mutationFn: (reportReason: string) =>
            reportsApi.reportPlayer(
                userId,
                reportReason
            ),

        onSuccess: () => {
            setReason('');
            setValidationError(null);

            onClose();

            toast.success(
                'Your report has been submitted.'
            );
        },
    });

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ): void {
        event.preventDefault();

        if (reportPlayer.isPending) {
            return;
        }

        const normalizedReason =
            reason.trim();

        if (
            normalizedReason.length === 0 ||
            normalizedReason.length >
                MAX_REASON_LENGTH
        ) {
            setValidationError(
                'Please enter a reason of 1–1000 characters.'
            );

            return;
        }

        setValidationError(null);
        reportPlayer.mutate(normalizedReason);
    }

    function handleClose(): void {
        if (reportPlayer.isPending) {
            return;
        }

        setValidationError(null);
        reportPlayer.reset();
        onClose();
    }

    const error =
        validationError ??
        (
            reportPlayer.isError
                ? toApiError(
                    reportPlayer.error
                ).message
                : null
        );

    return (
        <Modal
            open={open}
            title="Report Player"
            description={`Submit a report about ${displayName}.`}
            onClose={handleClose}
            closeOnBackdrop={
                !reportPlayer.isPending
            }
        >
            <form
                onSubmit={handleSubmit}
                className="space-y-5"
            >
                <div className="space-y-2">
                    <label
                        htmlFor="report-player-reason"
                        className="block text-sm font-semibold"
                    >
                        Reason for reporting
                    </label>

                    <textarea
                        id="report-player-reason"
                        value={reason}
                        onChange={(event) => {
                            setReason(
                                event.target.value
                            );
                        }}
                        maxLength={MAX_REASON_LENGTH}
                        rows={5}
                        required
                        placeholder="Describe the behavior you want to report..."
                        className="w-full"
                    />

                    <p className="ink-dialog__muted">
                        {reason.length}/
                        {MAX_REASON_LENGTH} characters
                    </p>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="ink-dialog__error"
                    >
                        {error}
                    </p>
                )}

                <div className="ink-dialog__actions">
                    <Button
                        variant="outline"
                        disabled={
                            reportPlayer.isPending
                        }
                        onClick={handleClose}
                    >
                        Cancel
                    </Button>

                    <Button
                        type="submit"
                        variant="danger"
                        isLoading={
                            reportPlayer.isPending
                        }
                    >
                        Submit Report
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
