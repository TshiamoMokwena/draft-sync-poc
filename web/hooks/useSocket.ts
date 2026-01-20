/**
 * useSocket hook - Manages Socket.IO connection lifecycle
 *
 * Key decisions:
 * - Connects on mount, disconnects on unmount
 * - Exposes connection status for UI feedback
 * - Uses singleton socket from lib/socket to avoid multiple connections
 */
"use client";

import { useEffect, useState } from "react";
import { socket, TypedSocket } from "@/lib/socket";

interface UseSocketReturn {
    socket: TypedSocket;
    isConnected: boolean;
}

export function useSocket(): UseSocketReturn {
    const [isConnected, setIsConnected] = useState(socket.connected);

    useEffect(() => {
        // Connect socket on mount
        socket.connect();

        function onConnect() {
            setIsConnected(true);
        }

        function onDisconnect() {
            setIsConnected(false);
        }

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);

        // Set initial state
        setIsConnected(socket.connected);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.disconnect();
        };
    }, []);

    return { socket, isConnected };
}
