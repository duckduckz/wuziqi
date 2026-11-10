using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CloudBoardArena.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddAiMatches : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "AiMatches",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<Guid>(type: "uuid", nullable: false),
                    Difficulty = table.Column<int>(type: "integer", nullable: false),
                    Status = table.Column<int>(type: "integer", nullable: false),
                    Result = table.Column<int>(type: "integer", nullable: true),
                    LastMoveNumber = table.Column<int>(type: "integer", nullable: false),
                    StartedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    FinishedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    xmin = table.Column<uint>(type: "xid", rowVersion: true, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AiMatches", x => x.Id);
                    table.CheckConstraint("CK_AiMatches_LastMoveNumber", "\"LastMoveNumber\" >= 0 AND \"LastMoveNumber\" <= 225");
                    table.ForeignKey(
                        name: "FK_AiMatches_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "AiMoves",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    AiMatchId = table.Column<Guid>(type: "uuid", nullable: false),
                    IsBot = table.Column<bool>(type: "boolean", nullable: false),
                    MoveNumber = table.Column<int>(type: "integer", nullable: false),
                    Row = table.Column<int>(type: "integer", nullable: false),
                    Column = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AiMoves", x => x.Id);
                    table.CheckConstraint("CK_AiMoves_Column", "\"Column\" >= 0 AND \"Column\" <= 14");
                    table.CheckConstraint("CK_AiMoves_MoveNumber", "\"MoveNumber\" >= 1 AND \"MoveNumber\" <= 225");
                    table.CheckConstraint("CK_AiMoves_Row", "\"Row\" >= 0 AND \"Row\" <= 14");
                    table.ForeignKey(
                        name: "FK_AiMoves_AiMatches_AiMatchId",
                        column: x => x.AiMatchId,
                        principalTable: "AiMatches",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AiMatches_UserId_StartedAt",
                table: "AiMatches",
                columns: new[] { "UserId", "StartedAt" });

            migrationBuilder.CreateIndex(
                name: "IX_AiMoves_AiMatchId_MoveNumber",
                table: "AiMoves",
                columns: new[] { "AiMatchId", "MoveNumber" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_AiMoves_AiMatchId_Row_Column",
                table: "AiMoves",
                columns: new[] { "AiMatchId", "Row", "Column" },
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "AiMoves");

            migrationBuilder.DropTable(
                name: "AiMatches");
        }
    }
}
