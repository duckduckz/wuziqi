import { InkPageHeading } from '@/components/ui';

import { useAuth } from '@/features/auth/hooks/useAuth';

import { RankList } from '../components/RankList';
import { MyRankPanel } from '../components/MyRankPanel';
import { TopPlayersPanel } from '../components/TopPlayersPanel';

import '../styles/ink-leaderboard.css';

export function LeaderboardPage() {
    const {
        user,
        isRegistered,
    } = useAuth();

    const currentUserId =
        isRegistered
            ? user?.id
            : undefined;

    return (
        <div className="ink-leaderboard">
            <InkPageHeading
                title="Leaderboard"
            />

            <div className="ink-leaderboard__layout">
                <RankList
                    key={currentUserId ?? 'anonymous'}
                    currentUserId={currentUserId}
                />

                <aside className="ink-leaderboard__sidebar">
                    <MyRankPanel
                        userId={currentUserId}
                    />

                    <TopPlayersPanel />
                </aside>
            </div>
        </div>
    );
}