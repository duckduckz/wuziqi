import { useState } from 'react';

import { Panel, Tabs, type TabItem } from '@/components/ui';
import { OnlinePlayersTab } from './OnlinePlayersTab';
import { FriendsTab } from './FriendsTab';
import { LobbyChatTab } from './LobbyChatTab';

type PlayerTab = 'online' | 'friends' | 'chat';

export function PlayersPanel() {
    const [activeTab, setActiveTab] =
        useState<PlayerTab>('online');

    const items: TabItem[] = [
        {
            id: 'online',
            label: 'Online',
            content: <OnlinePlayersTab />,
        },
        {
            id: 'friends',
            label: 'Friends',
            content: <FriendsTab />,
        },
        {
            id: 'chat',
            label: 'Lobby Chat',
            content: <LobbyChatTab />,
        },
    ];

    return (
        <Panel
            title="Players"
            tone="glow"
            className="min-w-0"
        >
            <Tabs
                items={items}
                value={activeTab}
                onValueChange={(value) =>
                    setActiveTab(value as PlayerTab)
                }
                ariaLabel="Lobby player sections"
            />
        </Panel>
    );
}