import type {
    GameHistoryQuery,
    Guid,
    LeaderboardQuery,
    MessageHistoryQuery,
    NotificationListQuery,
    OnlinePlayersQuery,
    PageQuery,
    PeriodLeaderboardQuery,
    PlayerSearchQuery,
    RoomListQuery,
} from '@/types/api';

// center TanStack Query keys.

export const queryKeys = {
    auth: {
        me: ['auth', 'me'] as const,
    },

    rooms: {
        all: ['rooms'] as const,

        list: (filters: RoomListQuery = {}) => ['rooms', 'list', filters] as const,

        detail: (roomId: Guid) => ['rooms', 'detail', roomId] as const,
    },

    games: {
        all: ['games'] as const,

        detail: (gameId: Guid) => ['games', 'detail', gameId] as const,

        moves: (gameId: Guid) => ['games', 'moves', gameId] as const,
        result: (gameId: Guid) => ['games', 'result', gameId] as const,
        spectatorCount: (gameId: Guid) => ['game', 'spectator-count', gameId] as const,
    },


    matchmaking: {
        status: ['matchmaking', 'status'] as const,
    },


    players: {
        profile: (userId: Guid) => ['players', 'profile', userId] as const,

        stats: (userId: Guid) => ['players', 'stats', userId] as const,

        history: ( userId: Guid, filters: GameHistoryQuery = {} ) => [
            'players',
            'history',
            userId,
            filters,
        ] as const,

        search: (filters: PlayerSearchQuery) => ['players', 'search', filters] as const,

        online: (filters: OnlinePlayersQuery = {}) => ['players', 'online', filters] as const,
        ratingHistoryForGame: (userId: Guid, gameId: Guid) => [
            'players',
            'rating-history',
            userId,
            gameId
        ] as const,

        ratingHistory: (userId: Guid, days: number) => [
            'players',
            'rating-history',
            userId,
            { days },
        ] as const,
    },

    leaderboard: {
        all: ['leaderboard'] as const,

        list: (
            filters: LeaderboardQuery = {},
            viewerId: Guid = 'anonymous'
        ) => [
            'leaderboard',
            'list',
            viewerId,
            filters,
        ] as const,

        myRank: (userId: Guid) => [
            'leaderboard',
            'my-rank',
            userId,
        ] as const,

        period: (
            filters: PeriodLeaderboardQuery
        ) => [
            'leaderboard',
            'period',
            filters,
        ] as const,
    },

    social: {
        friends: ['social', 'friends'] as const,
        friendsPresence: ['social', 'friends-presence'] as const,

        receivedRequests: ['social', 'friend-requests', 'received'] as const,

        sentRequests: ['social', 'friend-requests', 'sent'] as const,

        blockedUsers: ['social', 'blocks'] as const,
    },

    messages: {
        unreadCount: ['messages', 'unread-count'] as const,
        lobby: (filters: MessageHistoryQuery = {}) => ['messages', 'lobby', filters] as const,

        game: (gameId: Guid, filters: MessageHistoryQuery = {}) => ['messages', 'game', gameId, filters] as const,

        room: (roomId: Guid, filters: MessageHistoryQuery = {}) => [
            'messages',
            'room',
            roomId,
            filters
        ] as const,
        conversations: (pagination: PageQuery = {}) => ['messages', 'conversations', pagination] as const,


        conversationDetails: (conversationId: Guid) => [
            'messages',
            'conversation-detail',
            conversationId,
        ] as const,

        privateHistory: (
            conversationId: Guid,
            take: number
        ) => [
            'messages',
            'conversation',
            conversationId,
            { take },
            'infinite',
        ] as const,


        conversation: (conversationId: Guid, filters: MessageHistoryQuery = {}) => [
            'messages',
            'conversation',
            conversationId,
            filters,
        ] as const,
    },

    notifications: {
        all: ['notifications'] as const,

        list: (filters: NotificationListQuery = {}) => ['notifications', 'list', filters] as const,

        unreadCount: ['notifications', 'unread-count'] as const,
    },

    invites: {
        all: ['invites'] as const,

        received: ['invites', 'received'] as const,
    },


    ai: {
        all: ['ai-games'] as const,

        recent: (take: number = 20) => ['ai-games', 'recent', take] as const,

        detail: (matchId: Guid) => ['ai-games', 'detail', matchId] as const,
    },

    settings: {
        all: ['settings'] as const,

        privacy: (userId: Guid) => [
            'settings',
            'privacy',
            userId,
        ] as const,

        deletionAvailability: (userId: Guid) => [
            'settings',
            'deletion-availability',
            userId,
        ] as const,
    },

};
