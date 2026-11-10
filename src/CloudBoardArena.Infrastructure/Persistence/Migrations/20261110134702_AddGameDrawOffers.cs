using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CloudBoardArena.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddGameDrawOffers : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<DateTimeOffset>(
                name: "PendingDrawOfferedAt",
                table: "Games",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "PendingDrawOfferedByUserId",
                table: "Games",
                type: "uuid",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Games_PendingDrawOfferedByUserId",
                table: "Games",
                column: "PendingDrawOfferedByUserId");

            migrationBuilder.AddForeignKey(
                name: "FK_Games_AspNetUsers_PendingDrawOfferedByUserId",
                table: "Games",
                column: "PendingDrawOfferedByUserId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Games_AspNetUsers_PendingDrawOfferedByUserId",
                table: "Games");

            migrationBuilder.DropIndex(
                name: "IX_Games_PendingDrawOfferedByUserId",
                table: "Games");

            migrationBuilder.DropColumn(
                name: "PendingDrawOfferedAt",
                table: "Games");

            migrationBuilder.DropColumn(
                name: "PendingDrawOfferedByUserId",
                table: "Games");
        }
    }
}
