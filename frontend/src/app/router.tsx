import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { GuestOnlyRoute } from './routes/GuestOnlyRoute';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminRoute } from './routes/AdminRoute';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { AuthenticatedHomePage } from '@/features/auth/pages/AuthenticatedHomePage';
import { DesignSystemPreview } from '@/features/design-preview/DesignSystemPreview';
import { FeaturePlaceHolderPage } from '@/features/navigation/pages/FeaturePlaceholderPage';
import { NotFoundPage } from '@/features/navigation/pages/NotFoundPage';
import { RealtimeDiagnostics } from '@/features/realtime/components/RealtimeDiagnostics';

export function AppRouter() {
    return (
        <Routes>
            <Route
                path="/"
                element={<Navigate to="/lobby" replace />}
            />

        {/* Authentication pages */}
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

        {/* Recovery pages are publicly accessible */}
        <Route
            path="/forgot-password"
            element={<ForgotPasswordPage />}
        />

        <Route
            path="/reset-password"
            element={<ResetPasswordPage />}
        />

        {/* Preserve the standalone Phase 02 preview */}
        <Route
            path="/design-preview"
            element={<DesignSystemPreview />}
        />

        {/* Public pages with the shared navigation */}
        <Route element={<AppLayout />}>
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
            element={
                <FeaturePlaceHolderPage
                    title="Player Profile"
                    description="View another player's public profile, statistics, and history."
                    plannedPhase="Public player profiles"
                />
            }
            />
        </Route>

        {/* Authenticated application routes */}
        <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
            <Route
                path="/lobby"
                element={<AuthenticatedHomePage />}
            />

            {import.meta.env.DEV && (
                <Route
                    path="/dev/realtime"
                    element={<RealtimeDiagnostics />}
                />
            )}

            <Route
                path="/play"
                element={
                    <FeaturePlaceHolderPage
                        title="Play"
                        description="Choose how to play Gomoku."
                        plannedPhase="Play page"
                    />
                }
            />

            <Route
                path="/rooms/:roomId"
                element={
                <FeaturePlaceHolderPage
                    title="Room Waiting"
                    description="Join a room, view players, and prepare for a match."
                    plannedPhase="Rooms and waiting screen"
                />
                }
            />

            <Route
                path="/games/:gameId"
                element={
                <FeaturePlaceHolderPage
                    title="Multiplayer Game"
                    description="Play Gomoku on the 15×15 board."
                    plannedPhase="Multiplayer gameplay"
                />
                }
            />

            <Route
                path="/ai/:matchId"
                element={
                <FeaturePlaceHolderPage
                    title="Play Against AI"
                    description="Practice Gomoku against an AI opponent."
                    plannedPhase="AI gameplay"
                />
                }
            />

            <Route
                path="/friends"
                element={
                <FeaturePlaceHolderPage
                    title="Friends"
                    description="Manage friends and friend requests."
                    plannedPhase="Social features"
                />
                }
            />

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

            {/* Admin pages require an additional role guard */}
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

        {/* Unknown routes */}
        <Route element={<AppLayout />}>
            <Route
            path="*"
            element={<NotFoundPage />}
            />
        </Route>
        </Routes>
    );
}
