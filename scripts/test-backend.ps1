$ErrorActionPreference = "Stop"

docker compose -f compose.test.yml up -d --wait

if ($LASTEXITCODE -ne 0) {
    throw "Failed to start the test database."
}

$env:CBA_TEST_CONNECTION = "Host=localhost;Port=55433;Database=cloudboardarena_test;Username=cba_test;Password=local-integration-only"

dotnet test CloudBoardArena.sln -c Release --logger "console;verbosity=minimal"

if ($LASTEXITCODE -ne 0) {
    throw "Backend tests failed."
}

Write-Host "All backend tests passed."