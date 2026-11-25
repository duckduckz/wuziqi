import { useState } from 'react';

import {
    Clock3,
    Globe2,
    Search,
    Users,
} from 'lucide-react';

import {
    Avatar,
    Badge,
    Button,
    EmptyState,
    ErrorState,
    IconButton,
    InkActionBanner,
    InkChatPanel,
    InkCheckbox,
    InkConfirmationDialog,
    InkDivider,
    InkInfoList,
    InkInput,
    InkPageHeading,
    InkPagination,
    InkPlayerRow,
    InkRoomStatus,
    InkSectionTitle,
    InkSelect,
    Modal,
    Panel,
    Spinner,
    Tabs,
    TextField,
} from '@/components/ui';

export function InkComponentsPreview() {
    const [dark, setDark] = useState(false);

    const [activeTab, setActiveTab] = useState('players');

    const [search, setSearch] = useState('');

    const [status, setStatus] = useState('');

    const [friendsOnly, setFriendsOnly] = useState(false);

    const [modalOpen, setModalOpen] = useState(false);

    const [confirmOpen, setConfirmOpen] = useState(false);

    const [roomName, setRoomName] = useState('Ink Practice');

    const [page, setPage] = useState(1);

    const [feedback, setFeedback] = useState('');

    const background = dark
        ? '/assets/ink/backgrounds/game-night.webp'
        : '/assets/ink/backgrounds/lobby.webp';

    const tabItems = [
        {
            id: 'players',
            label: 'Players',
            content: (
                <div className="space-y-2">
                    <InkPlayerRow
                        name="ZenMaster"
                        online
                        detail="Online"
                    />

                    <InkPlayerRow
                        name="CloudBoarder"
                        online={false}
                        detail="Offline"
                    />
                </div>
            ),
        },
        {
            id: 'friends',
            label: 'Friends',
            content: (
                <EmptyState
                    title="No friends in this preview"
                    description="This is a visual example."
                />
            ),
        },
        {
            id: 'chat',
            label: 'Lobby Chat',
            content: (
                <p className="text-sm text-ink-panel-muted">
                    Chat preview content
                </p>
            ),
        },
    ];

    return (
        <div
            className="ink-ui min-h-screen"
            data-ink-theme={dark ? 'dark' : 'light'}
            style={{
                backgroundColor: 'var(--ink-page-bg)',
                backgroundImage: `url("${background}")`,
                backgroundSize: 'cover',
                backgroundPosition: 'center top',
                backgroundAttachment: 'fixed',
            }}
        >
            <div
                className="
                    mx-auto max-w-[1400px]
                    space-y-8 px-4 py-8
                    sm:px-6 lg:px-8
                "
            >
                <InkPageHeading
                    title="Ink UI Components"
                    description="CloudBoard Arena — Phase 3 visual preview"
                    backTo="/design-preview"
                    backLabel="Old Design Preview"
                    action={
                        <Button
                            variant="outline"
                            onClick={() =>
                                setDark((value) => !value)
                            }
                        >
                            Switch to {dark ? 'Light' : 'Dark'}
                        </Button>
                    }
                />

                <div
                    className="
                        grid items-start gap-6
                        lg:grid-cols-2
                    "
                >
                    <Panel title="Button Variants">
                        <div className="flex flex-wrap gap-3">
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
                                variant="ghost"
                                onClick={() => setModalOpen(true)}
                            >
                                Ghost
                            </Button>

                            <Button
                                variant="danger"
                                onClick={() => setConfirmOpen(true)}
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

                        <InkDivider
                            variant="diamond"
                            className="my-5"
                        />

                        <div className="flex items-center gap-3">
                            <IconButton
                                label="Search preview"
                                icon={<Search size={18} />}
                                onClick={() =>
                                    setFeedback('Search clicked')
                                }
                            />

                            <Spinner />

                            <span className="text-sm text-ink-panel-muted">
                                Icon Button and Spinner
                            </span>
                        </div>
                    </Panel>

                    <Panel title="Status Badges">
                        <div className="flex flex-wrap gap-3">
                            <Badge>Neutral</Badge>
                            <Badge tone="info">Info</Badge>
                            <Badge tone="success">Waiting</Badge>
                            <Badge tone="warning">Warning</Badge>
                            <Badge tone="danger">Playing</Badge>
                            <Badge tone="purple">Private</Badge>
                        </div>

                        <InkDivider
                            variant="diamond"
                            className="my-5"
                        />

                        <InkRoomStatus
                            status="waiting"
                            players="1 / 2 players"
                            visibility="Public"
                        />

                        <div className="mt-4 flex items-center gap-3">
                            <Avatar
                                name="ZenMaster"
                                online
                            />

                            <Avatar
                                name="CloudBoarder"
                                online={false}
                            />
                        </div>
                    </Panel>

                    <Panel title="Input and Form Controls">
                        <div className="space-y-4">
                            <TextField
                                label="Room Name"
                                value={roomName}
                                onChange={(event) =>
                                    setRoomName(event.target.value)
                                }
                                hint="Enter the name of your room."
                            />

                            <InkInput
                                label="Search players"
                                placeholder="Search players..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                            />

                            <InkSelect
                                label="Status"
                                value={status}
                                onChange={(event) =>
                                    setStatus(event.target.value)
                                }
                            >
                                <option value="">All Statuses</option>
                                <option value="waiting">Waiting</option>
                                <option value="playing">Playing</option>
                            </InkSelect>

                            <InkCheckbox
                                label="Friends only"
                                checked={friendsOnly}
                                onChange={(event) =>
                                    setFriendsOnly(event.target.checked)
                                }
                            />

                            <TextField
                                label="Error Example"
                                defaultValue="Invalid room"
                                error="Please choose a valid room name."
                            />
                        </div>
                    </Panel>

                    <Panel title="Tabs and Players">
                        <Tabs
                            items={tabItems}
                            value={activeTab}
                            onValueChange={setActiveTab}
                            ariaLabel="Ink preview tabs"
                        />
                    </Panel>

                    <Panel title="Traditional Dividers">
                        <div className="space-y-5">
                            <InkSectionTitle>
                                Room Information
                            </InkSectionTitle>

                            <InkDivider />

                            <InkDivider variant="diamond" />

                            <InkDivider variant="brush" />

                            <InkInfoList
                                items={[
                                    {
                                        id: 'mode',
                                        label: 'Mode',
                                        value: 'Standard 15×15',
                                        icon: <Clock3 size={16} />,
                                    },
                                    {
                                        id: 'visibility',
                                        label: 'Visibility',
                                        value: 'Public',
                                        icon: <Globe2 size={16} />,
                                    },
                                    {
                                        id: 'players',
                                        label: 'Players',
                                        value: '1 / 2',
                                        icon: <Users size={16} />,
                                    },
                                ]}
                            />
                        </div>
                    </Panel>

                    <Panel title="Empty and Error States">
                        <EmptyState
                            title="No rooms found"
                            description="Try adjusting your filters."
                        />

                        <InkDivider className="my-3" />

                        <ErrorState
                            title="Connection example"
                            message="This is a visual error preview."
                            onRetry={() =>
                                setFeedback('Retry clicked')
                            }
                        />
                    </Panel>
                </div>

                <Panel title="Action Banners">
                    <div
                        className="
                            grid gap-4
                            md:grid-cols-2
                        "
                    >
                        <InkActionBanner
                            kind="create-room"
                            title="Create Room"
                            description="Start a multiplayer match"
                            onClick={() => setModalOpen(true)}
                        />

                        <InkActionBanner
                            kind="play-ai"
                            title="Play vs AI"
                            description="Practice against the computer"
                            to="/play"
                        />
                    </div>
                </Panel>

                <div
                    className="
                        grid items-start gap-6
                        lg:grid-cols-2
                    "
                >
                    <Panel title="Chat Layout">
                        <InkChatPanel
                            title="Room Chat"
                            messages={
                                <p className="text-ink-panel-muted">
                                    No messages yet.
                                </p>
                            }
                            composer={
                                <div className="flex gap-2">
                                    <InkInput
                                        label="Message"
                                        placeholder="Type a message..."
                                    />

                                    <Button
                                        onClick={() =>
                                            setFeedback('Send clicked')
                                        }
                                    >
                                        Send
                                    </Button>
                                </div>
                            }
                        />
                    </Panel>

                    <Panel title="Pagination">
                        <InkPagination
                            page={page}
                            totalPages={5}
                            onPageChange={setPage}
                        />

                        {feedback && (
                            <p
                                role="status"
                                className="
                                    mt-4 text-sm
                                    text-ink-panel-muted
                                "
                            >
                                {feedback}
                            </p>
                        )}
                    </Panel>
                </div>
            </div>

            <Modal
                open={modalOpen}
                title="Create Room"
                description="Ink-style dialog preview"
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
                    value={roomName}
                    onChange={(event) =>
                        setRoomName(event.target.value)
                    }
                />
            </Modal>

            <InkConfirmationDialog
                open={confirmOpen}
                title="Confirm Action"
                message="This is a visual confirmation preview."
                confirmLabel="Confirm"
                danger
                onClose={() => setConfirmOpen(false)}
                onConfirm={() => {
                    setConfirmOpen(false);
                    setFeedback('Action confirmed');
                }}
            />
        </div>
    );
}