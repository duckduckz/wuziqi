global using Xunit;

global using System.Security.Cryptography;
global using System.Net;
global using System.Net.Http.Headers;
global using System.Net.Http.Json;
global using System.Text.Json;


global using CloudBoardArena.Infrastructure.Persistence;
global using CloudBoardArena.Api.Realtime.Services;
global using CloudBoardArena.Application.Common.Models;
global using CloudBoardArena.IntegrationTests.Infrastructure;
global using CloudBoardArena.Domain.Player;
global using CloudBoardArena.Domain.Games;


global using Microsoft.AspNetCore.Hosting;
global using Microsoft.AspNetCore.Mvc.Testing;
global using Microsoft.AspNetCore.Http.Connections;
global using Microsoft.AspNetCore.SignalR;
global using Microsoft.AspNetCore.SignalR.Client;

global using Microsoft.EntityFrameworkCore;

global using Microsoft.Extensions.Configuration;
global using Microsoft.Extensions.Hosting;
global using Microsoft.Extensions.DependencyInjection;


global using Npgsql;