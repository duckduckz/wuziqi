#!/bin/sh

set -eu

# verify that the application password is configured
: "${APP_DB_PASSWORD:?Set APP_DB_PASSWORD}"

# initialize the restricted application database role
psql \
    --no-psqlrc \
    -v ON_ERROR_STOP=1 \
    --username "$POSTGRES_USER" \
    --dbname "$POSTGRES_DB" <<'SQL'

\getenv app_password APP_DB_PASSWORD

BEGIN;

-- create the restricted application account
CREATE ROLE cba_app
    LOGIN
    NOSUPERUSER
    NOCREATEDB
    NOCREATEROLE
    NOREPLICATION
    NOBYPASSRLS
    PASSWORD :'app_password';

-- restrict database access
REVOKE ALL PRIVILEGES
    ON DATABASE cloudboardarena
    FROM PUBLIC;

GRANT CONNECT
    ON DATABASE cloudboardarena
    TO cba_app;

-- restrict schema creation
REVOKE CREATE
    ON SCHEMA public
    FROM PUBLIC;

GRANT USAGE
    ON SCHEMA public
    TO cba_app;

-- grant access to future application tables
ALTER DEFAULT PRIVILEGES
    FOR ROLE cba_migrator
    IN SCHEMA public
    GRANT SELECT, INSERT, UPDATE, DELETE
    ON TABLES
    TO cba_app;

-- grant access to future application sequences
ALTER DEFAULT PRIVILEGES
    FOR ROLE cba_migrator
    IN SCHEMA public
    GRANT USAGE, SELECT
    ON SEQUENCES
    TO cba_app;

COMMIT;

SQL

echo "CloudBoard Arena database roles initialized."
