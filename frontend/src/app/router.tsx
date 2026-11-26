import { Navigate, Route, Routes } from 'react-router';

import { AppLayout } from '@/components/layout/AppLayout';

import { GuestOnlyRoute } from './routes/GuestOnlyRoute';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminRoute } from './routes/AdminRoute';
import { ParticipantRoute } from './routes/ParticipantRoute';

// authentication
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';

// lobby
import { LobbyPage } from '@/features/lobby/pages/LobbyPage';

// play and ai
import { AiSetupPage } from '@/features/ai/pages/AiSetupPage';
import { AiGamePage } from '@/features/ai/pages/AiGamePage';
import { FindOpponentPage } from '@/features/play/pages/FindOpponentPage';

// rooms and games
import { RoomWaitingPage } from '@/features/rooms/pages/RoomWaitingPage';
import { RoomWatchPage } from '@/features/rooms/pages/RoomWatchPage';
import { GamePage } from '@/features/game/pages/GamePage';
import { GameInvitationPage } from '@/features/rooms/pages/GameInvitationPage';

// social
import { FriendsPage } from '@/features/social/pages/FriendsPage';

// profile
import { ProfilePage } from '@/features/profile/pages/ProfilePage';

// messaging and notifications
import { MessagesPage } from '@/features/messaging/pages/MessagesPage';
import { NotificationsPage } from '@/features/notifications/pages/NotificationsPage';

// shared pages
import { FeaturePlaceHolderPage } from '@/features/navigation/pages/FeaturePlaceholderPage';
import { NotFoundPage } from '@/features/navigation/pages/NotFoundPage';

// development tools
import { DesignSystemPreview } from '@/features/design-preview/DesignSystemPreview';
import { InkComponentsPreview } from '@/features/design-preview/InkComponentsPreview';
import { RealtimeDiagnostics } from '@/features/realtime/components/RealtimeDiagnostics';


export function AppRouter() {
    return (
        <Routes>
            <Route
                path="/"
                element={
                    <Navigate
                        to="/lobby"
                        replace
                    />
                }
            />

            {/* authentication */}
            <Route element={<GuestOnlyRoute />}>
                <Route
                    path="/login"
                    element={<LoginPage />}
                />

                <Route
                    path="/register"
                    element={<RegisterPage />}
                />
            </Route>

            {/* password recovery */}
            <Route
                path="/forgot-password"
                element={<ForgotPasswordPage />}
            />

            <Route
                path="/reset-password"
                element={<ResetPasswordPage />}
            />

            {/* design previews */}
            <Route
                path="/design-preview"
                element={<DesignSystemPreview />}
            />

            {import.meta.env.DEV && (
                <Route
                    path="/ink-preview"
                    element={<InkComponentsPreview />}
                />
            )}

            {/* public pages */}
            <Route element={<AppLayout />}>
                <Route
                    path="/lobby"
                    element={<LobbyPage />}
                />

                <Route
                    path="/leaderboard"
                    element={
                        <FeaturePlaceHolderPage
                            title="Leaderboard"
                            description="Discover top players and rankings."
                            plannedPhase="Leaderboard implementation"
                        />
                    }
                />

                <Route
                    path="/players/:userId"
                    element={<ProfilePage />}
                />
            </Route>

            {/* registered players */}
            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    {import.meta.env.DEV && (
                        <Route
                            path="/dev/realtime"
                            element={<RealtimeDiagnostics />}
                        />
                    )}

                    {/* play vs ai */}
                    <Route
                        path="/play"
                        element={<AiSetupPage />}
                    />

                    {/* online matchmaking */}
                    <Route
                        path="/play/find-opponent"
                        element={<FindOpponentPage />}
                    />

                    {/* ai game */}
                    <Route
                        path="/ai/:matchId"
                        element={<AiGamePage />}
                    />

                    {/* friends */}
                    <Route
                        path="/friends"
                        element={<FriendsPage />}
                    />

                    {/* notifications */}
                    <Route
                        path="/notifications"
                        element={<NotificationsPage />}
                    />

                    {/* game invitations */}
                    <Route
                        path="/invites/:inviteId"
                        element={<GameInvitationPage />}
                    />

                    {/* private messaging */}
                    <Route
                        path="/messages"
                        element={<MessagesPage />}
                    />

                    <Route
                        path="/messages/:conversationId"
                        element={<MessagesPage />}
                    />

                    {/* my profile */}
                    <Route
                        path="/profile"
                        element={<ProfilePage />}
                    />

                    {/* settings */}
                    <Route
                        path="/settings"
                        element={
                            <FeaturePlaceHolderPage
                                title="Settings"
                                description="Manage your account and game preferences."
                                plannedPhase="Settings"
                            />
                        }
                    />

                    {/* administration */}
                    <Route element={<AdminRoute />}>
                        <Route
                            path="/admin/reports"
                            element={
                                <FeaturePlaceHolderPage
                                    title="Admin Reports"
                                    description="Review player and message reports."
                                    plannedPhase="Moderation"
                                />
                            }
                        />
                    </Route>
                </Route>
            </Route>

            {/* players and guests */}
            <Route element={<ParticipantRoute />}>
                <Route element={<AppLayout />}>
                    <Route
                        path="/rooms/:roomId"
                        element={<RoomWaitingPage />}
                    />

                    <Route
                        path="/rooms/:roomId/watch"
                        element={<RoomWatchPage />}
                    />

                    <Route
                        path="/games/:gameId"
                        element={<GamePage />}
                    />
                </Route>
            </Route>

            {/* unknown routes */}
            <Route element={<AppLayout />}>
                <Route
                    path="*"
                    element={<NotFoundPage />}
                />
            </Route>
        </Routes>
    );
}