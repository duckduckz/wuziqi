import { useState } from 'react';

import {
    Tabs,
    type TabItem,
} from '@/components/ui';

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
            label: 'Players',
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
        <section
            aria-label="Lobby player sections"
            className="
                ink-lobby__editorial-section
                ink-lobby__players-section
                min-w-0
            "
        >
            <Tabs
                items={items}
                value={activeTab}
                onValueChange={(value) => {
                    setActiveTab(value as PlayerTab);
                }}
                ariaLabel="Lobby player sections"
            />
        </section>
    );
}
