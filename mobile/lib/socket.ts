/**
 * Socket.IO singleton for React Native
 *
 * Key decisions:
 * - Singleton pattern prevents multiple connections
 * - Uses machine IP for device testing (localhost for emulator)
 * - Mocked userId as per requirements
 */
import { io, Socket } from "socket.io-client";

// Types for socket events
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

export interface ServerToClientEvents {
    "draft:bootstrap": (payload: DraftBootstrapPayload) => void;
    "draft:sync": (payload: DraftSyncPayload) => void;
}

export interface ClientToServerEvents {
    "draft:update": (payload: DraftUpdatePayload) => void;
    "draft:clear": (payload: DraftClearPayload) => void;
}

export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

// NOTE: For physical devices, replace with your machine's IP address
// For Android emulator: use 10.0.2.2 instead of localhost
// For iOS simulator: localhost works
const SOCKET_URL = "http://10.143.240.39:3001";
const USER_ID = "user-1";

export const socket: TypedSocket = io(SOCKET_URL, {
    auth: {
        userId: USER_ID,
    },
    autoConnect: false,
});
