/**
 * Socket.IO singleton instance
 *
 * Key decisions:
 * - Singleton pattern to avoid multiple connections across components
 * - userId is hardcoded as "user-1" (mocked auth as per requirements)
 * - autoConnect: false allows us to control connection timing
 */
import { io, Socket } from "socket.io-client";

// Define event types for type safety
export interface DraftUpdatePayload {
    conversationId: string;
    text: string;
}

export interface DraftClearPayload {
    conversationId: string;
}

export interface DraftSyncPayload {
    conversationId: string;
    text: string;
}

export interface DraftBootstrapPayload {
    [conversationId: string]: string;
}

// Server-to-client events
export interface ServerToClientEvents {
    "draft:bootstrap": (payload: DraftBootstrapPayload) => void;
    "draft:sync": (payload: DraftSyncPayload) => void;
}

// Client-to-server events
export interface ClientToServerEvents {
    "draft:update": (payload: DraftUpdatePayload) => void;
    "draft:clear": (payload: DraftClearPayload) => void;
}

// Typed socket instance
export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

const SOCKET_URL = "http://localhost:3001";
const USER_ID = "user-1"; // Mocked userId as per requirements

// Create singleton socket instance
export const socket: TypedSocket = io(SOCKET_URL, {
    auth: {
        userId: USER_ID,
    },
    autoConnect: false, // Control when we connect
});
