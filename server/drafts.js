import { redis } from "./redis.js";

const DRAFT_TTL_SECONDS = 60 * 60 * 24; // 24 hours

export function draftKey(userId, conversationId) {
    return `draft:${userId}:${conversationId}`;
}

export async function saveDraft(userId, conversationId, text, clientUpdatedAt) {
    const key = draftKey(userId, conversationId);

    const existing = await redis.get(key);

    // If server has newer data, reject client update
    if (existing?.updatedAt && existing.updatedAt > clientUpdatedAt) {
        return existing; // authoritative
    }

    const payload = {
        text,
        updatedAt: clientUpdatedAt
    };

    await redis.set(key, payload, { ex: DRAFT_TTL_SECONDS });
    return payload;
}

export async function clearDraft(userId, conversationId) {
    await redis.del(draftKey(userId, conversationId));
}

export async function loadUserDrafts(userId) {
    const keys = await redis.keys(`draft:${userId}:*`);
    const drafts = {};

    for (const key of keys) {
        const conversationId = key.split(":")[2];
        const value = await redis.get(key);

        if (value?.text) {
            drafts[conversationId] = value;
        }
    }

    return drafts;
}
