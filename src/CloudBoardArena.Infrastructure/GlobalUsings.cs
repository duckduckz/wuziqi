global using Microsoft.AspNetCore.Identity;
global using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
global using Microsoft.EntityFrameworkCore;
global using Microsoft.EntityFrameworkCore.Metadata.Builders;
global using Microsoft.Extensions.DependencyInjection;
global using Microsoft.Extensions.Configuration;
global using Microsoft.Extensions.Options;
global using System.IdentityModel.Tokens.Jwt;
global using System.Security.Claims;
global using System.Security.Cryptography;
global using System.Text;
global using Microsoft.AspNetCore.Authentication.JwtBearer;
global using Microsoft.IdentityModel.Tokens;
global using System.Buffers.Binary;
global using Microsoft.EntityFrameworkCore.Storage;
global using MailKit.Net.Smtp;
global using MailKit.Security;
global using Microsoft.Extensions.Hosting;
global using MimeKit;
global using Microsoft.AspNetCore.Authorization;
global using System.ComponentModel.DataAnnotations;

global using CloudBoardArena.Domain.Games;
global using CloudBoardArena.Domain.Identity;
global using CloudBoardArena.Domain.Lobby;
global using CloudBoardArena.Domain.Messaging;
global using CloudBoardArena.Domain.Notifications;
global using CloudBoardArena.Domain.Operations;
global using CloudBoardArena.Domain.Player;
global using CloudBoardArena.Domain.Social;
global using CloudBoardArena.Domain.Matchmaking;


global using CloudBoardArena.Infrastructure.Identity;
global using CloudBoardArena.Infrastructure.Persistence;
global using CloudBoardArena.Infrastructure.Persistence.Repositories;
global using CloudBoardArena.Infrastructure.Authentication;
global using CloudBoardArena.Infrastructure.Rooms;
global using CloudBoardArena.Infrastructure.Presence;
global using CloudBoardArena.Infrastructure.Email;
global using CloudBoardArena.Infrastructure.Matchmaking;

global using CloudBoardArena.Application.Common.Abstractions;
global using CloudBoardArena.Application.Common.Models.ReadModels;
global using CloudBoardArena.Application.Authentication.Abstractions;
global using CloudBoardArena.Application.Authentication.Models;
global using CloudBoardArena.Application.Rooms.Abstractions;
global using CloudBoardArena.Application.Common.Errors;
global using CloudBoardArena.Application.Matchmaking;
global using CloudBoardArena.Application.Authentication;
global using CloudBoardArena.Application.Common.Pagination;
global using CloudBoardArena.Application.Players.Models;
global using CloudBoardArena.Application.Settings.Abstractions;


