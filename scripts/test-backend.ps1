
$ErrorActionPreference = "Stop"

# start the isolated integration test database
docker compose `
    -f compose.test.yml `
    -p cloudboardarena-test `
    up -d --wait test-db

if ($LASTEXITCODE -ne 0) {
    throw "Failed to start the test database."
}

# configure the integration test connection
$env:CBA_TEST_CONNECTION = "Host=localhost;Port=55433;Database=cloudboardarena_test;Username=cba_test;Password=local-integration-only"

# run all backend tests
dotnet test CloudBoardArena.sln `
    -c Release `
    --logger "console;verbosity=minimal"

if ($LASTEXITCODE -ne 0) {
    throw "Backend tests failed."
}

Write-Host "All backend tests passed."
