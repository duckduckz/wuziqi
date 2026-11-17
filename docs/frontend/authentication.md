# CloudBoard Arena — Frontend Authentication

## Overview

The frontend uses:

- React 19
- React Router
- React Hook Form
- Zod
- Zustand
- Axios
- TanStack Query

The backend uses ASP.NET Core Identity and JWT.

## Authentication endpoints

POST /api/auth/register
POST /api/auth/login
POST /api/auth/refresh
GET /api/auth/me
POST /api/auth/logout
POST /api/auth/logout-all
POST /api/auth/forgot-password
POST /api/auth/reset-password

## Access tokens

- Returned by the backend after login or registration
- Stored only in JavaScript memory
- Attached as Authorization: Bearer <token>
- Not persisted in localStorage

## Refresh tokens

- Issued as HttpOnly cookies
- Secure and SameSite=Strict
- Cookie path: /api/auth
- Rotated by POST /api/auth/refresh
- Not directly accessible from JavaScript

## Startup sequence

1. React starts.
2. AuthBootstrap calls restoreAuthSession.
3. The browser sends the refresh cookie.
4. The API validates and rotates the refresh token.
5. The frontend receives a new access token.
6. Zustand updates authentication state.
7. Protected routes render authenticated content.

## Authentication states

checking:
Session restoration is in progress.

authenticated:
A valid session is available.

anonymous:
No valid session is available.

unavailable:
The frontend could not verify the session due
to a temporary problem.

## Route protection

GuestOnlyRoute:
- /login
- /register

ProtectedRoute:
- /lobby

Password recovery:
- /forgot-password
- /reset-password

Development route:
- /design-preview

Frontend route protection is for navigation and UX.
Backend authorization remains authoritative.

## Logout

1. Call the backend logout endpoint.
2. Backend revokes the refresh token.
3. Clear the frontend access token.
4. Clear Zustand authentication state.
5. Clear private TanStack Query caches.
6. Disconnect realtime connections when implemented.
7. Navigate to Login.

## Password recovery

1. User requests a reset email.
2. Backend generates a password reset token.
3. Backend sends a reset link through SMTP.
4. User opens the Reset Password page.
5. Frontend submits email, token, and new password.
6. Backend validates the token and updates the password.

Development email server:
Mailpit

## Security considerations

- Never log JWTs or reset tokens.
- Do not persist access tokens in localStorage.
- Do not store refresh tokens in JavaScript.
- Keep production origins explicitly configured.
- Keep authentication responses out of public caches.
- Avoid exposing password reset tokens in referrers.
- Protect the application against XSS.
- Clear user-specific caches on account changes.
- Test session expiration and logout behavior.

## Future work

- Realtime connection cleanup
- Multi-tab session coordination
- Production SMTP configuration
- Production error monitoring
- Authentication end-to-end tests
- Deployment security review
