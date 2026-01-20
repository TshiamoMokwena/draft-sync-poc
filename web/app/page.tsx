/**
 * Main page - Orchestrates the draft sync application
 *
 * Key decisions:
 * - Uses hooks to separate socket and draft logic from UI
 * - State manages active conversation for switching
 * - Displays connection status for user feedback
 * - Layout: sidebar for conversations, main area for draft input
 */
"use client";

import { useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import { useDrafts } from "@/hooks/useDrafts";
import {
  ConversationList,
  CONVERSATIONS,
} from "@/components/ConversationList";
import { DraftInput } from "@/components/DraftInput";
import { SendButton } from "@/components/SendButton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  // Socket connection management
  const { isConnected } = useSocket();

  // Draft state management
  const { drafts, updateDraft, clearDraft, getDraftText } = useDrafts();

  // Active conversation state
  const [activeConversation, setActiveConversation] = useState(
    CONVERSATIONS[0].id
  );

  // Get current conversation details
  const currentConversation = CONVERSATIONS.find(
    (c) => c.id === activeConversation
  );
  const currentDraftText = getDraftText(activeConversation);

  // Handle draft text change
  const handleDraftChange = (text: string) => {
    updateDraft(activeConversation, text);
  };

  // Handle send button click
  const handleSend = () => {
    clearDraft(activeConversation);
    // In a real app, you would also send the message here
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header with connection status */}
        <header className="mb-6">
          <h1 className="text-2xl font-bold mb-2">Draft Sync Demo</h1>
          <div className="flex items-center gap-2 text-sm">
            <span
              className={`h-2 w-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"
                }`}
            />
            <span className="text-muted-foreground">
              {isConnected ? "Connected" : "Disconnected"}
            </span>
          </div>
        </header>

        {/* Main layout: sidebar + content */}
        <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6">
          {/* Sidebar - Conversation list */}
          <aside>
            <Card>
              <CardContent className="p-4">
                <ConversationList
                  activeConversation={activeConversation}
                  onSelect={setActiveConversation}
                  drafts={drafts}
                />
              </CardContent>
            </Card>
          </aside>

          {/* Main content - Draft input */}
          <main>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  #{currentConversation?.name ?? activeConversation}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <DraftInput
                  value={currentDraftText}
                  onChange={handleDraftChange}
                  conversationName={currentConversation?.name ?? activeConversation}
                />
                <div className="flex justify-end">
                  <SendButton
                    onSend={handleSend}
                    disabled={!currentDraftText.trim()}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Debug info - shows current draft states */}
            <Card className="mt-4">
              <CardHeader>
                <CardTitle className="text-sm text-muted-foreground">
                  Debug: Draft States
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs bg-muted p-3 rounded overflow-auto">
                  {JSON.stringify(drafts, null, 2) || "{}"}
                </pre>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    </div>
  );
}
