using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CloudBoardArena.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddCasualGames : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "IsCasual",
                table: "Games",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsCasual",
                table: "Games");
        }
    }
}
