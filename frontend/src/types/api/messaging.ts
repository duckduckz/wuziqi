import type { Guid, IsoDateTime, PageQuery } from './common';

export interface LobbyMessage {
    id: Guid;
    senderUserId: Guid;
    senderUsername: string;
    senderDisplayName: string;
    content: string;
    createdAt: IsoDateTime;
}

export interface GameMessage extends LobbyMessage {
    gameId: Guid;
}

export interface RoomMessage extends LobbyMessage {
    roomId: Guid;
}

export interface PrivateMessage extends LobbyMessage {
    conversationId: Guid;
    readAt: IsoDateTime | null;
}


export interface Conversation {
    conversationId: Guid;
    otherUserId: Guid;
    otherUsername: string;
    otherDisplayName: string;
    otherAvatarUrl: string;
    createdAt: IsoDateTime;
    lastMessageAt: IsoDateTime | null;
    unreadCount: number;
    lastMessagePreview: string;
    lastMessageSenderUserId: Guid | null;
    isBlocked: boolean;
}


export interface MessageHistoryQuery {
    before?: IsoDateTime;
    take?: number;
}

export type ConversationListQuery = PageQuery;

export interface SendMessageRequest {
    content: string;
}

export interface CreateConversationRequest {
    otherUserId: Guid;
}

export interface CreateConversationResponse {
    conversationId: Guid;
}
