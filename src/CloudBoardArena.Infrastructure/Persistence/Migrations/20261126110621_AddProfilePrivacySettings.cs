using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CloudBoardArena.Infrastructure.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddProfilePrivacySettings : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<bool>(
                name: "ShowBio",
                table: "PlayerProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShowJoinedDate",
                table: "PlayerProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShowMatchHistory",
                table: "PlayerProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: true);

            migrationBuilder.AddColumn<bool>(
                name: "ShowRatingHistory",
                table: "PlayerProfiles",
                type: "boolean",
                nullable: false,
                defaultValue: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ShowBio",
                table: "PlayerProfiles");

            migrationBuilder.DropColumn(
                name: "ShowJoinedDate",
                table: "PlayerProfiles");

            migrationBuilder.DropColumn(
                name: "ShowMatchHistory",
                table: "PlayerProfiles");

            migrationBuilder.DropColumn(
                name: "ShowRatingHistory",
                table: "PlayerProfiles");
        }
    }
}
