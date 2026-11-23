namespace CloudBoardArena.Infrastructure.Persistence;

public sealed class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole<Guid>, Guid>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
    {
    }

    // identity
    public DbSet<RefreshToken> RefreshTokens => Set<RefreshToken>();

    // social
    public DbSet<FriendRequest> FriendRequests => Set<FriendRequest>();
    public DbSet<Friendship> Friendships => Set<Friendship>();
    public DbSet<UserBlock> UserBlocks => Set<UserBlock>();

    // messaging
    public DbSet<LobbyMessage> LobbyMessages => Set<LobbyMessage>();
    public DbSet<GameMessage> GameMessages => Set<GameMessage>();
    public DbSet<RoomMessage> RoomMessages => Set<RoomMessage>();

    public DbSet<Conversation> Conversations => Set<Conversation>();

    public DbSet<PrivateMessage> PrivateMessages => Set<PrivateMessage>();

    // notifications
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<GameInvite> GameInvites => Set<GameInvite>();


    // lobby
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<RoomPlayer> RoomPlayers => Set<RoomPlayer>();

    // matchmaking
    public DbSet<MatchmakingTicket> MatchmakingTickets
        => Set<MatchmakingTicket>();


    //games
    public DbSet<Game> Games => Set<Game>();
    public DbSet<Move> Moves => Set<Move>();

    // player
    public DbSet<PlayerProfile> PlayerProfiles => Set<PlayerProfile>();

    public DbSet<PlayerStats> PlayerStats => Set<PlayerStats>();

    public DbSet<PlayerRating> PlayerRatings => Set<PlayerRating>();

    public DbSet<PlayerRatingHistory> PlayerRatingHistories
        => Set<PlayerRatingHistory>();

    public DbSet<PlayerAchievement> PlayerAchievements
        => Set<PlayerAchievement>();



    // operations
    public DbSet<Report> Reports => Set<Report>();


    protected override void OnModelCreating(
        ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        builder.ApplyConfigurationsFromAssembly(
            typeof(ApplicationDbContext).Assembly);
    }

    // ai
    public DbSet<AiMatch> AiMatches => Set<AiMatch>();

    public DbSet<AiMove> AiMoves => Set<AiMove>();

}
