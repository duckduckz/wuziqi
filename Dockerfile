FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

COPY global.json ./

COPY src/CloudBoardArena.Domain/CloudBoardArena.Domain.csproj \
    src/CloudBoardArena.Domain/

COPY src/CloudBoardArena.Application/CloudBoardArena.Application.csproj \
    src/CloudBoardArena.Application/

COPY src/CloudBoardArena.Infrastructure/CloudBoardArena.Infrastructure.csproj \
    src/CloudBoardArena.Infrastructure/

COPY src/CloudBoardArena.Api/CloudBoardArena.Api.csproj \
    src/CloudBoardArena.Api/

RUN dotnet restore \
    src/CloudBoardArena.Api/CloudBoardArena.Api.csproj

COPY src/ ./src/

RUN dotnet publish \
    src/CloudBoardArena.Api/CloudBoardArena.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore \
    /p:UseAppHost=false


FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

COPY --from=build /app/publish .

# prepare persistent data protection storage
USER root

RUN mkdir -p /app/keys \
    && chown "$APP_UID" /app/keys \
    && chmod 700 /app/keys

# run the application as a non-root user
USER $APP_UID

ENTRYPOINT ["dotnet", "CloudBoardArena.Api.dll"]
