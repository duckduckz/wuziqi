
<div align="center">

<img src="frontend/public/assets/ink/branding/cloudboard-logo.webp" alt="CloudBoard Arena" width="180">

# CloudBoard Arena

An online Gomoku platform built with C# and React, featuring real-time multiplayer gameplay, AI opponents and a Chinese ink-wash inspired interface.

[![Backend CI](https://github.com/duckduckz/wuziqi/actions/workflows/backend-ci.yml/badge.svg?branch=main)](https://github.com/duckduckz/wuziqi/actions/workflows/backend-ci.yml)
[![Frontend CI](https://github.com/duckduckz/wuziqi/actions/workflows/frontend-ci.yml/badge.svg?branch=main)](https://github.com/duckduckz/wuziqi/actions/workflows/frontend-ci.yml)

<!-- Add links when available:
[Live Demo](YOUR_PROJECT_URL) · [Portfolio](YOUR_PORTFOLIO_URL) · [Demo Video](YOUR_VIDEO_URL)
-->

</div>

![CloudBoard Arena Lobby](docs/screenshots/lobby.png)

## About

CloudBoard Arena is a personal project inspired by Gomoku (五子棋), a traditional strategy game where two players compete to form five consecutive stones on a board.

I started this project to explore full-stack development with C#, particularly real-time communication, multiplayer game logic and backend architecture. Over time, it evolved into a platform with matchmaking, player rankings, social features and computer-controlled opponents.

The interface takes inspiration from traditional Chinese ink-wash painting (水墨画).

## Features

- **Multiplayer:** Real-time 15 × 15 Gomoku, ranked and casual matches, private rooms, rematches and spectator mode.
- **Solo play:** Rule-based AI opponents with three difficulty levels.
- **Matchmaking:** Automatically find available opponents.
- **Social:** Friends, private messages, room chat, invitations and notifications.
- **Rankings:** Player ratings, leaderboards, match history and performance statistics.
- **Accounts:** Registration, authentication, session management and profile privacy.

## Screenshots

### Gameplay

![Gameplay](docs/screenshots/gameplay.jpeg)

| Waiting Room | Solo Play |
| --- | --- |
| ![Waiting Room](docs/screenshots/room-waiting.jpeg) | ![Solo Play](docs/screenshots/solo-play.jpeg) |

| Player Profile | Other Player Profile |
| --- | --- |
| ![Profile](docs/screenshots/profile.jpeg) | ![Other Player Profile](docs/screenshots/profile2.jpeg) |

### Leaderboard

![Leaderboard](docs/screenshots/leaderboard.jpeg)

| Friends | Messages |
| --- | --- |
| ![Friends](docs/screenshots/friends.jpeg) | ![Messages](docs/screenshots/messages.jpeg) |

## Demo

https://github.com/user-attachments/assets/c6657ff4-7b1d-4a99-8b18-ff6318e41fcd

## Tech Stack

| | Technologies |
| --- | --- |
| Backend | C#, .NET 10, ASP.NET Core, EF Core |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Database | PostgreSQL 17 |
| Real-time | SignalR |
| State Management | TanStack Query, Zustand |
| Authentication | ASP.NET Core Identity, JWT |
| Testing | xUnit, Vitest, React Testing Library |
| Infrastructure | Docker, Docker Compose, Caddy |
| CI | GitHub Actions |

## Architecture

The backend is organized into Domain, Application, Infrastructure and API layers. The frontend follows a feature-based structure.

Game operations are validated on the server through REST APIs, while SignalR distributes updates to connected players and spectators.

```mermaid
flowchart TD
    Client["React / TypeScript"]
    Caddy["Caddy"]
    API["ASP.NET Core API"]
    SignalR["SignalR Hubs"]
    Application["Application Services"]
    Domain["Domain Model"]
    Infrastructure["Infrastructure / EF Core"]
    DB[("PostgreSQL")]

    Client <-->|HTTPS / WSS| Caddy
    Caddy --> API
    Caddy <--> SignalR
    API --> Application
    SignalR --> Application
    Application --> Domain
    Application --> Infrastructure
    Infrastructure --> DB
```

Some implementation decisions:

- Server-authoritative game validation and win detection.
- Heuristic AI with immediate win detection and defensive move selection.
- JWT authentication with refresh-token rotation and HttpOnly cookies.
- Separate development, integration-test and production databases.
- Restricted production database permissions and a dedicated migration service.

## Project Structure

```text
wuziqi/
    src/
        CloudBoardArena.Api/
        CloudBoardArena.Application/
        CloudBoardArena.Domain/
        CloudBoardArena.Infrastructure/

    frontend/
        public/
        src/

    tests/
        CloudBoardArena.Application.Tests/
        CloudBoardArena.Domain.Tests/
        CloudBoardArena.IntegrationTests/

    docs/
    scripts/
    deploy/
    tools/
    .github/workflows/

    compose.yml
    compose.test.yml
    compose.prod.yml
    Dockerfile
    CloudBoardArena.sln
```

## Getting Started

### Requirements

- Git
- Docker and Docker Compose
- .NET 10 SDK and Node.js 24 for local development and testing

### Run Locally

Clone the repository:

```bash
git clone https://github.com/duckduckz/wuziqi.git
cd wuziqi
```

Create a `.env` file using `.env.example` and configure your local database password and Base64-encoded JWT signing key.

Start PostgreSQL and build the API:

```bash
docker compose up -d --wait db
docker compose build api
```

Apply database migrations:

```bash
docker compose run --rm --no-deps -e Database__MigrateOnly=true api
```

Start the application after migrations complete successfully:

```bash
docker compose up -d
```

| Service | URL |
| --- | --- |
| Frontend | https://localhost:5173 |
| API Documentation | http://localhost:8080/scalar/v1 |
| API Health | http://localhost:8080/health/ready |
| Mailpit | http://localhost:8025 |

The frontend uses HTTPS with a local development certificate.

Stop the environment:

```bash
docker compose down
```

## Testing

Backend tests use a separate PostgreSQL database.

```powershell
.\scripts\test-backend.ps1
```

Frontend checks:

```bash
cd frontend
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

GitHub Actions runs backend and frontend checks, automated tests and production Docker builds.

## Deployment

The production configuration uses Docker Compose, Caddy, ASP.NET Core and PostgreSQL. The React frontend is compiled into static assets and served over HTTPS.

Development, integration testing and production are configured independently.

See [compose.prod.yml](compose.prod.yml) and [.env.production.example](.env.production.example) for the production configuration.



## Author

Yaya Zhang — [GitHub](https://github.com/duckduckz)

<!-- Add your personal portfolio:
[Portfolio](YOUR_PORTFOLIO_URL)
-->
