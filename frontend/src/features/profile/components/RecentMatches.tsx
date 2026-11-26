import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

import { InkSectionTitle } from '@/components/ui';
import { toApiError } from '@/lib/api/apiError';
import { usePlayerMatchHistory } from '../hooks/usePlayerMatchHistory';
import { MatchHistoryTable } from './MatchHistoryTable';
import { MatchHistoryModal } from './MatchHistoryModal';

interface RecentMatchesProps {
    userId: string;
    viewerUserId?: string;
    createdAt: string | null;
}

export function RecentMatches({
    userId,
    viewerUserId,
    createdAt,
}: RecentMatchesProps) {
    const [historyOpen, setHistoryOpen] =
        useState(false);

    const historyQuery = usePlayerMatchHistory(
        userId,
        {
            page: 1,
            pageSize: 5,
        }
    );

    return (
        <section className="ink-profile__recent">
            <div className="ink-profile__section-header">
                <InkSectionTitle>
                    Recent Matches
                </InkSectionTitle>

                <button
                    type="button"
                    className="ink-profile__text-link"
                    onClick={() => setHistoryOpen(true)}
                >
                    View All

                    <ArrowRight
                        size={17}
                        aria-hidden="true"
                    />
                </button>
            </div>

            {historyQuery.isPending && (
                <p role="status">
                    Loading recent matches...
                </p>
            )}

            {historyQuery.isError && (
                <div role="alert">
                    {toApiError(
                        historyQuery.error
                    ).message}

                    <button
                        type="button"
                        className="ink-profile__text-link"
                        onClick={() =>
                            void historyQuery.refetch()
                        }
                    >
                        Retry
                    </button>
                </div>
            )}

            {historyQuery.isSuccess && (
                <MatchHistoryTable
                    matches={historyQuery.data.items}
                    profileUserId={userId}
                    viewerUserId={viewerUserId}
                />
            )}

            {historyOpen && (
                <MatchHistoryModal
                    userId={userId}
                    viewerUserId={viewerUserId}
                    createdAt={createdAt}
                    onClose={() => setHistoryOpen(false)}
                />
            )}
        </section>
    );
}