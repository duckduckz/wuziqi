import { Navigate, Route, Routes } from 'react-router';

import { AppLayout } from '@/components/layout/AppLayout';

import { GuestOnlyRoute } from './routes/GuestOnlyRoute';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminRoute } from './routes/AdminRoute';

// Authentication
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';

// Lobby
import { LobbyPage } from '@/features/lobby/pages/LobbyPage';

// Play and AI
import { AiSetupPage } from '@/features/ai/pages/AiSetupPage';
import { AiGamePage } from '@/features/ai/pages/AiGamePage';
import { FindOpponentPage } from '@/features/play/pages/FindOpponentPage';

// Rooms and Games
import { RoomWaitingPage } from '@/features/rooms/pages/RoomWaitingPage';
import { RoomWatchPage } from '@/features/rooms/pages/RoomWatchPage';
import { GamePage } from '@/features/game/pages/GamePage';

// Social
import { FriendsPage } from '@/features/social/pages/FriendsPage';

// Shared pages
import { FeaturePlaceHolderPage } from '@/features/navigation/pages/FeaturePlaceholderPage';
import { NotFoundPage } from '@/features/navigation/pages/NotFoundPage';

// Development tools
import { DesignSystemPreview } from '@/features/design-preview/DesignSystemPreview';
import { InkComponentsPreview } from '@/features/design-preview/InkComponentsPreview';
import { RealtimeDiagnostics } from '@/features/realtime/components/RealtimeDiagnostics';


import { ParticipantRoute } from './routes/ParticipantRoute';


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

            <Route
                path="/forgot-password"
                element={<ForgotPasswordPage />}
            />

            <Route
                path="/reset-password"
                element={<ResetPasswordPage />}
            />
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


            <Route element={<AppLayout />}>
                {/* Public Lobby */}
                <Route
                    path="/lobby"
                    element={<LobbyPage />}
                />

                {/* Public Leaderboard */}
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

                {/* Public Player Profile */}
                <Route
                    path="/players/:userId"
                    element={
                        <FeaturePlaceHolderPage
                            title="Player Profile"
                            description="View another player's public profile, statistics, and history."
                            plannedPhase="Public player profiles"
                        />
                    }
                />
            </Route>


            <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                    {/* Realtime diagnostics */}
                    {import.meta.env.DEV && (
                        <Route
                            path="/dev/realtime"
                            element={<RealtimeDiagnostics />}
                        />
                    )}

                    {/* Play vs AI */}
                    <Route
                        path="/play"
                        element={<AiSetupPage />}
                    />

                    {/* Find online opponent */}
                    <Route
                        path="/play/find-opponent"
                        element={<FindOpponentPage />}
                    />


                    {/* AI Game */}
                    <Route
                        path="/ai/:matchId"
                        element={<AiGamePage />}
                    />

                    {/* Friends */}
                    <Route
                        path="/friends"
                        element={<FriendsPage />}
                    />

                    {/* Private Messages */}
                    <Route
                        path="/messages"
                        element={
                            <FeaturePlaceHolderPage
                                title="Messages"
                                description="View your private conversations."
                                plannedPhase="Private messaging"
                            />
                        }
                    />

                    {/* Single Conversation */}
                    <Route
                        path="/messages/:conversationId"
                        element={
                            <FeaturePlaceHolderPage
                                title="Conversation"
                                description="Read and send messages with another player."
                                plannedPhase="Private messaging"
                            />
                        }
                    />

                    {/* Notifications */}
                    <Route
                        path="/notifications"
                        element={
                            <FeaturePlaceHolderPage
                                title="Notifications"
                                description="Review game invitations, friend requests, and updates."
                                plannedPhase="Notification center"
                            />
                        }
                    />

                    {/* My Profile */}
                    <Route
                        path="/profile"
                        element={
                            <FeaturePlaceHolderPage
                                title="My Profile"
                                description="Manage your profile and view your game statistics."
                                plannedPhase="Player profile"
                            />
                        }
                    />

                    {/* Settings */}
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



            <Route element={<AppLayout />}>
                <Route
                    path="*"
                    element={<NotFoundPage />}
                />
            </Route>
        </Routes>
    );
}
