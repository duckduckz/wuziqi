import { useState } from 'react';
import { Bell, Cloud, Home, MessageCircle, Plus, Sparkles, Trophy, Users} from 'lucide-react';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { PageBackground } from '@/components/layout/PageBackground';
import {
  Avatar,
  Badge,
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  Modal,
  Panel,
  Spinner,
  Tabs,
  TextField,
} from '@/components/ui';

import { DevelopmentHealthCheck } from './DevelopmentHealthCheck';

const sampleRooms = [
    {
        id: '1',
        name: 'Casual Practice',
        host: 'ZenMaster',
        players: '1 / 2',
        image: '/assets/room-themes/sakura-temple.webp',
        status: 'Waiting',
    },
    {
        id: '2',
        name: 'Ranked Grind',
        host: 'Mochi',
        players: '2 / 2',
        image: '/assets/room-themes/mount-fuji.webp',
        status: 'Playing',
    },
    {
        id: '3',
        name: 'New Player Welcome',
        host: 'Haru',
        players: '1 / 2',
        image: '/assets/room-themes/moonlit-lake.webp',
        status: 'Waiting',
    },
] as const;

const samplePlayers = [
    { name: 'Mochi', online: true },
    { name: 'Haru', online: true },
    { name: 'Kaito', online: false },
];

export function DesignSystemPreview() {
    const [activeTab, setActiveTab] = useState('online');

    const [modalOpen, setModalOpen] = useState(false);

    const [roomName, setRoomName] = useState('Sakura Practice');

    const [search, setSearch] = useState('');

    const filteredPlayers = samplePlayers.filter((player) =>
        player.name
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const playerTabs = [{
        id: 'online',
        label: 'Online',
        content: (
                <div className="space-y-4">
                    {filteredPlayers.map((player) => (
                        <div
                            key={player.name}
                            className="flex items-center gap-3"
                        >
                        <Avatar
                            name={player.name}
                            online={player.online}
                        />

                        <div>
                            <p className="font-medium text-white">
                                {player.name}
                            </p>

                            <p className="text-xs text-slate-400">
                                Sample player
                            </p>
                        </div>
                    </div>
                ))}

                {filteredPlayers.length === 0 && (
                    <EmptyState
                        title="No matching players"
                    />
                )}
                </div>
        ),
        },
        {
            id: 'friends',
            label: 'Friends',
            content: (
                <EmptyState
                    title="Friends preview"
                    description="Friend data will be connected in Phase 13."
                />
            ),
        },
        {
            id: 'chat',
            label: 'Lobby Chat',
            content: (
                <EmptyState
                    title="Lobby chat preview"
                    description="Realtime chat will be connected in Phase 07."
                />
            ),
        },
    ];

  return (
    <PageBackground variant="lobby" showDecorations>
      <div className="arena-content mx-auto max-w-[1600px] px-4 pb-12 sm:px-6">
        {/* Header preview */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-cyan-400/20 py-5">
            <BrandLogo variant="full" />


          <nav
            aria-label="Preview navigation"
            className="flex items-center gap-4 text-sm text-slate-300"
          >
            <span className="flex items-center gap-1 text-arena-cyan">
              <Home size={17} />
              Lobby
            </span>

            <span>Play</span>

            <span className="flex items-center gap-1">
              <Trophy size={17} />
              Leaderboard
            </span>
          </nav>

          <div className="flex items-center gap-2">
            <IconButton
              icon={<MessageCircle size={19} />}
              label="Messages preview"
              disabled
            />

            <IconButton
              icon={<Bell size={19} />}
              label="Notifications preview"
              disabled
            />

            <Avatar name="ZenMaster" online />
          </div>
        </header>

        <main className="space-y-7 pt-8">
          <div>
            <Badge tone="info">
              Phase 02 — Design System
            </Badge>

            <h2 className="mt-4 text-3xl font-bold text-white">
              Visual Component Preview
            </h2>

            <p className="mt-2 text-sm text-slate-400">
              Sample interface only. Real rooms and player
              data will be connected in later phases.
            </p>
          </div>

          {/* main layout */}
          <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,0.85fr)]">
            <div className="min-w-0 space-y-5">
              {/* Action cards */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Panel tone="glow">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-cyan-400/15 p-4">
                      <Plus
                        size={30}
                        className="text-arena-cyan"
                      />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold">
                        Create Room
                      </h3>

                      <p className="text-sm text-slate-400">
                        Open a styled modal
                      </p>
                    </div>
                  </div>

                  <Button
                    className="mt-5"
                    fullWidth
                    onClick={() => setModalOpen(true)}
                  >
                    Preview Create Room
                  </Button>
                </Panel>

                <Panel>
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-purple-500/20 p-4">
                      <Sparkles
                        size={30}
                        className="text-purple-300"
                      />
                    </div>

                    <div>
                      <h3 className="text-lg font-bold">
                        Play vs AI
                      </h3>

                      <p className="text-sm text-slate-400">
                        Coming in Phase 12
                      </p>
                    </div>
                  </div>

                  <Button
                    className="mt-5"
                    fullWidth
                    variant="secondary"
                    disabled
                  >
                    Gameplay not connected
                  </Button>
                </Panel>
              </div>

              {/* room card preview */}
              <Panel title="Game Rooms — Visual Preview">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {sampleRooms.map((room) => (
                    <article
                      key={room.id}
                      className="overflow-hidden rounded-2xl border border-arena-border bg-slate-950/60"
                    >

                        <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950">
                            <img
                                src={room.image}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="absolute inset-0 h-full w-full object-cover"
                            />

                            {/* dark overlay for readable status badges */}
                            <div
                                className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-black/20"
                                aria-hidden="true"
                            />

                            {/* Room status */}
                            <div className="absolute top-3 left-3 z-10">
                                <Badge
                                tone={
                                    room.status === 'Waiting'
                                    ? 'success'
                                    : 'danger'
                                }
                                >
                                {room.status}
                                </Badge>
                            </div>
                        </div>


                      <div className="space-y-3 p-3">
                        <h3 className="font-semibold text-white">
                          {room.name}
                        </h3>

                        <div className="flex justify-between gap-2 text-xs text-slate-400">
                          <span>Host: {room.host}</span>
                          <span>{room.players}</span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <Badge>15 × 15</Badge>

                          <Button
                            size="sm"
                            variant="outline"
                            disabled
                          >
                            Join
                          </Button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </Panel>
            </div>

            {/* players panel */}
            <Panel title="Players">
              <TextField
                label="Search sample players"
                placeholder="Search players..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
              />

              <div className="mt-5">
                <Tabs
                  items={playerTabs}
                  value={activeTab}
                  onValueChange={setActiveTab}
                  ariaLabel="Player panel"
                />
              </div>
            </Panel>
          </div>

          {/* Component state samples */}
          <div className="grid items-start gap-5 lg:grid-cols-3">
            <Panel title="Button Variants">
              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => setModalOpen(true)}
                >
                  Primary
                </Button>

                <Button
                  variant="secondary"
                  onClick={() => setModalOpen(true)}
                >
                  Secondary
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setModalOpen(true)}
                >
                  Outline
                </Button>

                <Button
                  variant="danger"
                  onClick={() => setModalOpen(true)}
                >
                  Danger
                </Button>

                <Button disabled>
                  Disabled
                </Button>

                <Button isLoading>
                  Loading
                </Button>
              </div>
            </Panel>

            <Panel title="Status and Loading">
              <div className="flex flex-wrap gap-2">
                <Badge tone="success">
                  Online
                </Badge>

                <Badge tone="warning">
                  In Room
                </Badge>

                <Badge tone="danger">
                  Playing
                </Badge>

                <Badge tone="purple">
                  Private
                </Badge>
              </div>

              <div className="mt-6 flex items-center gap-3">
                <Spinner />

                <span className="text-sm text-slate-400">
                  Loading indicator
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3">
                <Users className="text-arena-cyan" />
                <Avatar name="Mochi" online />
                <Avatar name="Haru" online={false} />
              </div>
            </Panel>

            <Panel title="Empty and Error States">
              <EmptyState
                title="No rooms found"
                description="This is an empty-state example."
              />

              <div className="border-t border-white/10">
                <ErrorState
                  title="Connection example"
                  message="This is only a visual error-state preview."
                />
              </div>
            </Panel>
          </div>

          {/* Existing real backend check */}
          <DevelopmentHealthCheck />
        </main>
      </div>

      {/* Interactive modal preview */}
      <Modal
        open={modalOpen}
        title="Create Room"
        description="This is the Phase 02 modal design preview."
        onClose={() => setModalOpen(false)}
        footer={
          <Button
            variant="outline"
            onClick={() => setModalOpen(false)}
          >
            Close
          </Button>
        }
      >
        <TextField
          label="Room Name"
          placeholder="Enter room name"
          value={roomName}
          onChange={(event) =>
            setRoomName(event.target.value)
          }
        />

        <p className="mt-4 text-xs text-slate-400">
          Actual room creation will be implemented
          in Phase 08.
        </p>
      </Modal>
    </PageBackground>
  );
}
