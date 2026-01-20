/**
 * useDrafts hook - Manages draft state and sync logic
 */
import { useEffect, useState, useCallback, useRef } from "react";
import { socket, DraftBootstrapPayload, DraftSyncPayload } from "@/lib/socket";

interface DraftState {
    text: string;
    localTimestamp: number;
}

interface DraftsMap {
    [conversationId: string]: DraftState;
}

interface UseDraftsReturn {
    drafts: DraftsMap;
    updateDraft: (conversationId: string, text: string) => void;
    clearDraft: (conversationId: string) => void;
    getDraftText: (conversationId: string) => string;
}

const DEBOUNCE_MS = 500;

export function useDrafts(): UseDraftsReturn {
    const [drafts, setDrafts] = useState<DraftsMap>({});
    const debounceTimers = useRef<{ [conversationId: string]: NodeJS.Timeout }>(
        {}
    );

    useEffect(() => {
        function onBootstrap(payload: DraftBootstrapPayload) {
            const now = Date.now();
            const bootstrappedDrafts: DraftsMap = {};
            for (const [conversationId, text] of Object.entries(payload)) {
                bootstrappedDrafts[conversationId] = { text, localTimestamp: now };
            }
            setDrafts(bootstrappedDrafts);
        }

        socket.on("draft:bootstrap", onBootstrap);
        return () => {
            socket.off("draft:bootstrap", onBootstrap);
        };
    }, []);

    useEffect(() => {
        function onSync(payload: DraftSyncPayload) {
            const { conversationId, text } = payload;
            const now = Date.now();
            setDrafts((prev) => {
                const existing = prev[conversationId];
                if (!existing || now - existing.localTimestamp > DEBOUNCE_MS + 100) {
                    return { ...prev, [conversationId]: { text, localTimestamp: now } };
                }
                return prev;
            });
        }

        socket.on("draft:sync", onSync);
        return () => {
            socket.off("draft:sync", onSync);
        };
    }, []);

    useEffect(() => {
        return () => {
            Object.values(debounceTimers.current).forEach(clearTimeout);
        };
    }, []);

    const updateDraft = useCallback((conversationId: string, text: string) => {
        const now = Date.now();
        setDrafts((prev) => ({
            ...prev,
            [conversationId]: { text, localTimestamp: now },
        }));

        if (debounceTimers.current[conversationId]) {
            clearTimeout(debounceTimers.current[conversationId]);
        }

        debounceTimers.current[conversationId] = setTimeout(() => {
            socket.emit("draft:update", { conversationId, text });
            delete debounceTimers.current[conversationId];
        }, DEBOUNCE_MS);
    }, []);

    const clearDraft = useCallback((conversationId: string) => {
        if (debounceTimers.current[conversationId]) {
            clearTimeout(debounceTimers.current[conversationId]);
            delete debounceTimers.current[conversationId];
        }
        setDrafts((prev) => {
            const newDrafts = { ...prev };
            delete newDrafts[conversationId];
            return newDrafts;
        });
        socket.emit("draft:clear", { conversationId });
    }, []);

    const getDraftText = useCallback(
        (conversationId: string): string => {
            return drafts[conversationId]?.text ?? "";
        },
        [drafts]
    );

    return { drafts, updateDraft, clearDraft, getDraftText };
}
