# CloudBoard Arena — Backend Operations

## Architecture

- ASP.NET Core 10 REST API and SignalR
- PostgreSQL 17 through EF Core
- JWT authentication with refresh token rotation
- Docker container deployment to Azure App Service
- Application Insights / OpenTelemetry

## Environments

| Environment | Database |
| --- | --- |
| Development | cloudboardarena_dev |
| Integration tests | cloudboardarena_test |
| Production | Dedicated Azure PostgreSQL database |

Never run integration tests against production or development data.

## Health endpoints

- GET /health/live — process liveness
- GET /health/ready — database readiness

Both endpoints return minimal status information.

## Configuration

Required runtime settings:

- ConnectionStrings__DefaultConnection
- Jwt__SigningKey
- Jwt__Issuer
- Jwt__Audience
- Cors__AllowedOrigins__0

Optional telemetry setting:

- APPLICATIONINSIGHTS_CONNECTION_STRING

Store secrets in Azure configuration / Key Vault.
Never commit production secrets.

## Database migrations

Generate and review migrations during development.

Production migrations run as a controlled release step,
not automatically from multiple API instances.

Before a production schema change:

1. Review migration code and generated SQL.
2. Confirm a suitable backup/recovery point exists.
3. Apply the migration to staging first.
4. Schedule a production migration window if required.
5. Apply the approved migration once.
6. Deploy the matching API version.
7. Check /health/ready and run smoke tests.

For destructive or incompatible schema changes, use
backward-compatible expand/migrate/contract deployments.

## Operational checks

When an incident occurs:

1. Check /health/live.
2. Check /health/ready.
3. Review App Service container logs.
4. Search Application Insights for the trace/correlation ID.
5. Check PostgreSQL connectivity and database capacity.
6. Check recent deployment and migration activity.

Never paste access tokens, database passwords or private
message contents into an incident report.

## SignalR

The initial production backend runs on a single API instance.

ConnectionRegistry and rate-limit counters are in process
memory and are not shared across independent instances.

Reconnect clients must rejoin groups and retrieve authoritative
state from REST endpoints.

Scale-out requires a reviewed distributed presence and
subscription strategy.

## Security

- Public registration cannot assign Admin roles.
- Admin provisioning uses the offline bootstrap tool.
- Refresh cookies are HttpOnly and Secure.
- Configure production CORS with the exact frontend origin.
- Rate limits are applied to sensitive operations.

## Incident response

If a signing key is exposed:
1. Rotate it through secure configuration.
2. Expect existing access tokens to become invalid.
3. Review refresh-token/session revocation requirements.
4. Investigate whether credentials or data were exposed.

If PostgreSQL credentials are exposed:
1. Rotate database credentials.
2. Update the application secret/configuration.
3. Restart or redeploy affected applications.
4. Review database connection and access logs.