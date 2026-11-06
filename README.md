
# CloudBoard Arena

CloudBoard Arena is an online multiplayer Gomoku (Five in a Row) platform built with ASP.NET Core, React, TypeScript, PostgreSQL and SignalR.

The game supports authenticated players, 15×15 Gomoku matches, friend requests, room invitations, realtime messaging, spectators and player statistics.

## Tech stack

**Backend**
- C# / .NET 10 / ASP.NET Core Web API
- Entity Framework Core
- PostgreSQL
- ASP.NET Core Identity and JWT
- SignalR

**Frontend (planned)**
- React + TypeScript + Vite
- Tailwind CSS

**Quality and DevOps**
- xUnit
- ASP.NET Core integration tests
- Docker / Docker Compose
- GitHub Actions

## Main features

- Registration, login, JWT and refresh tokens
- Player profiles, search and leaderboard
- Friend requests and user blocking
- Public and private rooms
- Two-player Gomoku with move validation
- Win, draw, resignation and Elo rating updates
- Lobby, game and private chat
- Game invitations and notifications
- Admin reporting and moderation
- SignalR gameplay, chat and presence events
- Reconnect and spectator support

## Architecture

The backend uses four projects:

| Project | Responsibility |
|---|---|
| CloudBoardArena.Domain | Game rules, entities and business invariants |
| CloudBoardArena.Application | Use cases, services and repository interfaces |
| CloudBoardArena.Infrastructure | EF Core, PostgreSQL, Identity and repositories |
| CloudBoardArena.Api | REST controllers, SignalR hubs and HTTP configuration |

Business commands are handled through REST and Application services. SignalR broadcasts changes after successful database commits.

PostgreSQL is the authoritative source for game and room state.

## Requirements

- .NET 10 SDK compatible with `global.json`
- Docker Desktop (for PostgreSQL and container testing)
- PostgreSQL 17, or compatible PostgreSQL installation
- dotnet-ef CLI for migrations

## Local backend setup

1. Clone the repository.

```powershell
git clone https://github.com/duckduckz/wuziqi.git
cd wuziqi
```

2. Restore packages.

```powershell
dotnet restore CloudBoardArena.sln
```

3. Start PostgreSQL.

```powershell
docker compose up -d db
```

4. Configure development secrets using .NET user-secrets or environment variables.

Required settings:

- `ConnectionStrings:DefaultConnection`
- `Jwt:SigningKey` (Base64 of at least 32 random bytes)

The development Docker database is available on localhost port 55432.

5. Apply EF migrations.

```powershell
dotnet ef database update `
  --project src/CloudBoardArena.Infrastructure/CloudBoardArena.Infrastructure.csproj `
  --startup-project src/CloudBoardArena.Api/CloudBoardArena.Api.csproj `
  --context ApplicationDbContext
```

6. Run the API.

```powershell
dotnet run `
  --project src/CloudBoardArena.Api/CloudBoardArena.Api.csproj `
  --launch-profile https
```

The default HTTPS API address is:

https://localhost:7157

Scalar API documentation is available in Development at:

https://localhost:7157/scalar

## SignalR hubs

| Hub | Route |
|---|---|
| PresenceHub | /hubs/presence |
| LobbyHub | /hubs/lobby |
| GameHub | /hubs/game |
| UserHub | /hubs/user |

All four hubs require authentication.

REST endpoints create authoritative changes; clients then receive matching SignalR notifications.

A reconnecting client must rejoin its groups and fetch the current game state through REST.

## Testing

Run Domain tests:

```powershell
dotnet test tests/CloudBoardArena.Domain.Tests/CloudBoardArena.Domain.Tests.csproj
```

Run Application tests:

```powershell
dotnet test tests/CloudBoardArena.Application.Tests/CloudBoardArena.Application.Tests.csproj
```

Start the dedicated PostgreSQL test database:

```powershell
docker compose -f compose.test.yml up -d
```

Set `CBA_TEST_CONNECTION` to the dedicated `cloudboardarena_test` database before running database tests.

Example connection string:

Host=localhost;Port=55433;Database=cloudboardarena_test;Username=cba_test;Password=local-integration-only

Run the integration tests:

```powershell
dotnet test tests/CloudBoardArena.IntegrationTests/CloudBoardArena.IntegrationTests.csproj
```

The integration-test factory applies migrations to the test database automatically.

## Docker

To build the API image:

```powershell
docker build -t cloudboardarena-api .
```

To run the development Docker stack, first create `.env` using `.env.example`, then migrate the Docker development database, and start the API:

```powershell
docker compose up -d --build api
```

The Docker API runs on http://localhost:8080 for local development.

For production, configure HTTPS, database credentials, JWT secrets and the frontend origin through secure deployment settings.

