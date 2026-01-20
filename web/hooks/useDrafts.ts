/**
 * useDrafts hook - Manages draft state and sync logic
 *
 * Key decisions:
 * - Stores drafts as { text, localTimestamp } to handle sync conflicts
 * - Debounces draft:update emissions by 500ms to reduce server load
 * - On draft:sync, only updates if local draft is older (prevents overwriting active typing)
 * - Separates local state updates (immediate) from server emissions (debounced)
 */
"use client";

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

    // Store debounce timers per conversation
    const debounceTimers = useRef<{ [conversationId: string]: NodeJS.Timeout }>(
        {}
    );

    // Handle bootstrap event (initial draft load on connect)
    useEffect(() => {
        function onBootstrap(payload: DraftBootstrapPayload) {
            const now = Date.now();
            const bootstrappedDrafts: DraftsMap = {};

            for (const [conversationId, text] of Object.entries(payload)) {
                bootstrappedDrafts[conversationId] = {
                    text,
                    localTimestamp: now,
                };
            }

            setDrafts(bootstrappedDrafts);
        }

        socket.on("draft:bootstrap", onBootstrap);

        return () => {
            socket.off("draft:bootstrap", onBootstrap);
        };
    }, []);

    // Handle sync event (updates from other devices)
    useEffect(() => {
        function onSync(payload: DraftSyncPayload) {
            const { conversationId, text } = payload;
            const now = Date.now();

            setDrafts((prev) => {
                const existing = prev[conversationId];

                // Only update if we don't have a local draft or if our local draft is older
                // This prevents overwriting text the user is actively typing
                // We use a small buffer (100ms) to account for network latency
                if (!existing || now - existing.localTimestamp > DEBOUNCE_MS + 100) {
                    return {
                        ...prev,
                        [conversationId]: {
                            text,
                            localTimestamp: now,
                        },
                    };
                }

                return prev;
            });
        }

        socket.on("draft:sync", onSync);

        return () => {
            socket.off("draft:sync", onSync);
        };
    }, []);

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            Object.values(debounceTimers.current).forEach((timer) =>
                clearTimeout(timer)
            );
        };
    }, []);

    /**
     * Update draft for a conversation
     * - Updates local state immediately for responsive UI
     * - Debounces server emission to reduce network traffic
     */
    const updateDraft = useCallback((conversationId: string, text: string) => {
        const now = Date.now();

        // Update local state immediately
        setDrafts((prev) => ({
            ...prev,
            [conversationId]: {
                text,
                localTimestamp: now,
            },
        }));

        // Clear existing timer for this conversation
        if (debounceTimers.current[conversationId]) {
            clearTimeout(debounceTimers.current[conversationId]);
        }

        // Set new debounced emission
        debounceTimers.current[conversationId] = setTimeout(() => {
            socket.emit("draft:update", { conversationId, text });
            delete debounceTimers.current[conversationId];
        }, DEBOUNCE_MS);
    }, []);

    /**
     * Clear draft for a conversation
     * - Clears local state immediately
     * - Cancels any pending debounced updates
     * - Emits draft:clear to server
     */
    const clearDraft = useCallback((conversationId: string) => {
        // Cancel any pending debounced update
        if (debounceTimers.current[conversationId]) {
            clearTimeout(debounceTimers.current[conversationId]);
            delete debounceTimers.current[conversationId];
        }

        // Clear local state
        setDrafts((prev) => {
            const newDrafts = { ...prev };
            delete newDrafts[conversationId];
            return newDrafts;
        });

        // Emit clear to server
        socket.emit("draft:clear", { conversationId });
    }, []);

    /**
     * Get draft text for a conversation
     * Returns empty string if no draft exists
     */
    const getDraftText = useCallback(
        (conversationId: string): string => {
            return drafts[conversationId]?.text ?? "";
        },
        [drafts]
    );

    return { drafts, updateDraft, clearDraft, getDraftText };
}
