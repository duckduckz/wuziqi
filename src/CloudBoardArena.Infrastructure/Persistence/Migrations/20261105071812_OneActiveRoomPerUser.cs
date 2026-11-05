using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CloudBoardArena.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class OneActiveRoomPerUser : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateIndex(
                name: "UX_RoomPlayers_OneActiveRoomPerUser",
                table: "RoomPlayers",
                column: "UserId",
                unique: true,
                filter: "\"LeftAt\" IS NULL ");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "UX_RoomPlayers_OneActiveRoomPerUser",
                table: "RoomPlayers");
        }
    }
}
