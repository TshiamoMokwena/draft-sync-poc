/**
 * useSocket hook - Manages Socket.IO connection lifecycle
 */
import { useEffect, useState } from "react";
import { socket, TypedSocket } from "@/lib/socket";

interface UseSocketReturn {
    socket: TypedSocket;
    isConnected: boolean;
}

export function useSocket(): UseSocketReturn {
    const [isConnected, setIsConnected] = useState(socket.connected);

    useEffect(() => {
        socket.connect();

        function onConnect() {
            setIsConnected(true);
        }

        function onDisconnect() {
            setIsConnected(false);
        }

        socket.on("connect", onConnect);
        socket.on("disconnect", onDisconnect);
        setIsConnected(socket.connected);

        return () => {
            socket.off("connect", onConnect);
            socket.off("disconnect", onDisconnect);
            socket.disconnect();
        };
    }, []);

    return { socket, isConnected };
}
