import {
    beforeAll,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from 'vitest';

import {
    fireEvent,
    render,
    screen,
    waitFor,
} from '@testing-library/react';

import {
    QueryClient,
    QueryClientProvider,
} from '@tanstack/react-query';

import { ReportPlayerDialog } from './ReportPlayerDialog';

import { reportsApi } from '../api/reportsApi';

vi.mock('../api/reportsApi', () => ({
    reportsApi: {
        reportPlayer: vi.fn(),
    },
}));

vi.mock('sonner', () => ({
    toast: {
        success: vi.fn(),
    },
}));

beforeAll(() => {
    HTMLDialogElement.prototype.showModal =
        function () {
            this.setAttribute('open', '');
        };

    HTMLDialogElement.prototype.close =
        function () {
            this.removeAttribute('open');
        };
});

beforeEach(() => {
    vi.clearAllMocks();
});

function renderReport(
    onClose = vi.fn()
) {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
            mutations: {
                retry: false,
            },
        },
    });

    render(
        <QueryClientProvider client={queryClient}>
            <ReportPlayerDialog
                open
                userId="target-user-id"
                displayName="Test Player"
                onClose={onClose}
            />
        </QueryClientProvider>
    );

    return {
        onClose,
    };
}

describe('ReportPlayerDialog', () => {
    it('shows the player name and reason input', () => {
        renderReport();

        expect(
            screen.getByText(
                /Test Player/
            )
        ).toBeInTheDocument();

        expect(
            screen.getByRole('textbox', {
                name: 'Reason for reporting',
            })
        ).toBeInTheDocument();
    });

    it('requires a non-empty report reason', () => {
        renderReport();

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Submit Report',
            })
        );

        expect(
            reportsApi.reportPlayer
        ).not.toHaveBeenCalled();
    });

    it('submits the real target ID and normalized reason', async () => {
        vi.mocked(
            reportsApi.reportPlayer
        ).mockResolvedValue(undefined);

        const { onClose } =
            renderReport();

        fireEvent.change(
            screen.getByRole('textbox', {
                name: 'Reason for reporting',
            }),
            {
                target: {
                    value: '  Repeated harassment  ',
                },
            }
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Submit Report',
            })
        );

        await waitFor(() => {
            expect(
                reportsApi.reportPlayer
            ).toHaveBeenCalledWith(
                'target-user-id',
                'Repeated harassment'
            );
        });

        await waitFor(() => {
            expect(
                onClose
            ).toHaveBeenCalledOnce();
        });
    });

    it('shows API errors', async () => {
        vi.mocked(
            reportsApi.reportPlayer
        ).mockRejectedValue(
            new Error('Report failed')
        );

        renderReport();

        fireEvent.change(
            screen.getByRole('textbox', {
                name: 'Reason for reporting',
            }),
            {
                target: {
                    value: 'Inappropriate behavior',
                },
            }
        );

        fireEvent.click(
            screen.getByRole('button', {
                name: 'Submit Report',
            })
        );

        expect(
            await screen.findByRole('alert')
        ).toBeInTheDocument();
    });
});
