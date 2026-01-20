import {
    saveDraft,
    clearDraft,
    loadUserDrafts
} from "./drafts.js";

export function setupSocket(io) {
    io.on("connection", async (socket) => {
        const userId = socket.handshake.auth.userId;

        if (!userId) {
            socket.disconnect();
            return;
        }

        socket.join(`user:${userId}`);

        // Bootstrap drafts
        const drafts = await loadUserDrafts(userId);
        socket.emit("draft:bootstrap", drafts);

        socket.on("draft:update", async ({ conversationId, text }) => {
            await saveDraft(userId, conversationId, text);

            socket.to(`user:${userId}`).emit("draft:sync", {
                conversationId,
                text
            });
        });

        socket.on("draft:reconcile", async ({ drafts: clientDrafts }) => {
            const serverDrafts = await loadUserDrafts(userId);
            const resolved = {};

            for (const convoId of new Set([
                ...Object.keys(clientDrafts),
                ...Object.keys(serverDrafts)
            ])) {
                const client = clientDrafts[convoId];
                const server = serverDrafts[convoId];

                if (!server || (client && client.updatedAt > server.updatedAt)) {
                    if (client) {
                        await saveDraft(
                            userId,
                            convoId,
                            client.text,
                            client.updatedAt
                        );
                        resolved[convoId] = client;
                    }
                } else {
                    resolved[convoId] = server;
                }
            }

            socket.emit("draft:reconciled", resolved);
        });


        socket.on("draft:clear", async ({ conversationId }) => {
            await clearDraft(userId, conversationId);

            socket.to(`user:${userId}`).emit("draft:sync", {
                conversationId,
                text: ""
            });
        });
    });
}
