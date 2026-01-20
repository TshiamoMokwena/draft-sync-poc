/**
 * ConversationList - Displays list of conversations
 *
 * Key decisions:
 * - Uses Card component from shadcn for consistent styling
 * - Highlights active conversation with different styling
 * - Draft indicator shows when a conversation has unsaved text
 */
"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Predefined conversations as per requirements
export const CONVERSATIONS = [
    { id: "general", name: "General" },
    { id: "random", name: "Random" },
    { id: "project-x", name: "Project X" },
] as const;

interface ConversationListProps {
    activeConversation: string;
    onSelect: (conversationId: string) => void;
    drafts: { [conversationId: string]: { text: string } };
}

export function ConversationList({
    activeConversation,
    onSelect,
    drafts,
}: ConversationListProps) {
    return (
        <div className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                Conversations
            </h2>
            {CONVERSATIONS.map((conversation) => {
                const hasDraft = Boolean(
                    drafts[conversation.id]?.text?.trim()
                );
                const isActive = activeConversation === conversation.id;

                return (
                    <Button
                        key={conversation.id}
                        variant={isActive ? "default" : "ghost"}
                        className={cn(
                            "w-full justify-start gap-2",
                            isActive && "font-semibold"
                        )}
                        onClick={() => onSelect(conversation.id)}
                    >
                        <span className="flex-1 text-left">{conversation.name}</span>
                        {hasDraft && (
                            <span className="h-2 w-2 rounded-full bg-yellow-500" title="Has draft" />
                        )}
                    </Button>
                );
            })}
        </div>
    );
}
