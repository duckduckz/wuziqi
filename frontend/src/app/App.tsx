import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from 'react-router';

import { ProtectedRoute } from './routes/ProtectedRoute';
import { GuestOnlyRoute } from './routes/GuestOnlyRoute';

import { AuthBootstrap } from
  '@/features/auth/components/AuthBootstrap';

import { LoginPage } from
  '@/features/auth/pages/LoginPage';

import { RegisterPage } from
  '@/features/auth/pages/RegisterPage';

import { ForgotPasswordPage } from
  '@/features/auth/pages/ForgotPasswordPage';

import { ResetPasswordPage } from
  '@/features/auth/pages/ResetPasswordPage';

import { AuthenticatedHomePage } from
  '@/features/auth/pages/AuthenticatedHomePage';

import { DesignSystemPreview } from
  '@/features/design-preview/DesignSystemPreview';

export default function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap />

      <Routes>
        {/* Default route */}
        <Route
          path="/"
          element={<Navigate to="/lobby" replace />}
        />

        {/* Login and registration for guests */}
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

        {/* Password recovery - accessible to everyone */}
        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/reset-password"
          element={<ResetPasswordPage />}
        />

        {/* Authenticated pages */}
        <Route element={<ProtectedRoute />}>
          <Route
            path="/lobby"
            element={<AuthenticatedHomePage />}
          />
        </Route>

        {/* Phase 02 design preview */}
        <Route
          path="/design-preview"
          element={<DesignSystemPreview />}
        />

        {/* Unknown routes */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
