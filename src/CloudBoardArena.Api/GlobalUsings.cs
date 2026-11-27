global using System.Security.Claims;
global using Microsoft.AspNetCore.Identity;
global using System.ComponentModel.DataAnnotations;
global using System.Net;
global using Microsoft.AspNetCore.DataProtection;
global using Microsoft.AspNetCore.HttpOverrides;

global using CloudBoardArena.Infrastructure;
global using CloudBoardArena.Infrastructure.Persistence;
global using CloudBoardArena.Infrastructure.Identity;
global using CloudBoardArena.Infrastructure.Authentication;

global using CloudBoardArena.Application.Common.Abstractions;
global using CloudBoardArena.Application.Authentication;
global using CloudBoardArena.Application.Common.Errors;
global using CloudBoardArena.Application.Authentication.Models;
global using CloudBoardArena.Application.Authentication.Services;
global using CloudBoardArena.Application.Authentication.Abstractions;
global using CloudBoardArena.Application.Common.Pagination;
global using CloudBoardArena.Application;
global using CloudBoardArena.Application.Common.Models.ReadModels;
global using CloudBoardArena.Application.Players.Abstractions;
global using CloudBoardArena.Application.Players.Models;
global using CloudBoardArena.Application.Games.Abstractions;
global using CloudBoardArena.Application.Games.Models;
global using CloudBoardArena.Application.Notifications.Abstractions;
global using CloudBoardArena.Application.Messaging.Abstractions;
global using CloudBoardArena.Application.Invitations.Abstractions;
global using CloudBoardArena.Application.Authentication.Invitations.Models;
global using CloudBoardArena.Application.Moderation.Abstractions;
global using CloudBoardArena.Application.Common.Realtime.Events;
global using CloudBoardArena.Application.Matchmaking;
global using CloudBoardArena.Application.Settings.Abstractions;
global using CloudBoardArena.Application.Settings.Models;

global using CloudBoardArena.Domain.Player;
global using CloudBoardArena.Domain.Lobby;
global using CloudBoardArena.Domain.Games;
global using CloudBoardArena.Domain.Messaging;
global using CloudBoardArena.Domain.Operations;
global using CloudBoardArena.Domain.Notifications;
global using CloudBoardArena.Domain.Social;
global using CloudBoardArena.Domain.Identity;

global using CloudBoardArena.Application.Social.Abstractions;
global using CloudBoardArena.Application.Social.Models;
global using CloudBoardArena.Application.Rooms.Abstractions;
global using CloudBoardArena.Application.Rooms.Models;
global using CloudBoardArena.Api.Authentication;
global using CloudBoardArena.Api.Contracts.Authentication;
global using CloudBoardArena.Api.Middleware;
global using CloudBoardArena.Api.Errors;
global using CloudBoardArena.Api.Contracts.Common;
global using CloudBoardArena.Api.Validation;
global using CloudBoardArena.Api.Contracts.Players;
global using CloudBoardArena.Api.Contracts.Social;
global using CloudBoardArena.Api.Contracts.Rooms;
global using CloudBoardArena.Api.Contracts.Games;
global using CloudBoardArena.Api.Contracts.Messaging;
global using CloudBoardArena.Api.Contracts.Invitations;
global using CloudBoardArena.Api.BackgroundServices;
global using CloudBoardArena.Api.Contracts.Reports;
global using CloudBoardArena.Application.Common.Models;
global using CloudBoardArena.Api.Realtime.Services;
global using CloudBoardArena.Api.Realtime.Hubs;
global using CloudBoardArena.Api.Security;
global using CloudBoardArena.Api.Extensions;


global using Scalar.AspNetCore;
global using Microsoft.AspNetCore.Mvc;
global using Microsoft.AspNetCore.Authorization;
global using Microsoft.AspNetCore.WebUtilities;
global using Microsoft.AspNetCore.Diagnostics.HealthChecks;
global using Microsoft.AspNetCore.RateLimiting;
global using Microsoft.OpenTelemetry;

global using Microsoft.EntityFrameworkCore;
global using Npgsql;
global using FluentValidation;
global using Microsoft.AspNetCore.Mvc.Filters;
global using Microsoft.AspNetCore.Mvc.ModelBinding;
global using Microsoft.AspNetCore.SignalR;
global using System.Globalization;
global using System.Threading.RateLimiting;
global using System.Diagnostics;

global using Microsoft.Extensions.Diagnostics.HealthChecks;

