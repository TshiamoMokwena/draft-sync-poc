/**
 * Draft Sync Screen - Main screen for draft composition
 */
import { useState } from "react";
import {
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { Text, View } from "@/components/Themed";
import { useSocket } from "@/hooks/useSocket";
import { useDrafts } from "@/hooks/useDrafts";

const CONVERSATIONS = [
  { id: "general", name: "General" },
  { id: "random", name: "Random" },
  { id: "project-x", name: "Project X" },
] as const;

export default function DraftSyncScreen() {
  const { isConnected } = useSocket();
  const { drafts, updateDraft, clearDraft, getDraftText } = useDrafts();
  const [activeConversation, setActiveConversation] = useState<string>(
    CONVERSATIONS[0].id
  );

  const currentConversation = CONVERSATIONS.find(
    (c) => c.id === activeConversation
  );
  const currentDraftText = getDraftText(activeConversation);

  const handleDraftChange = (text: string) => {
    updateDraft(activeConversation, text);
  };

  const handleSend = () => {
    clearDraft(activeConversation);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Draft Sync</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              isConnected ? styles.connected : styles.disconnected,
            ]}
          />
          <Text style={styles.statusText}>
            {isConnected ? "Connected" : "Disconnected"}
          </Text>
        </View>
      </View>

      {/* Conversation Tabs */}
      <View style={styles.tabsContainer}>
        {CONVERSATIONS.map((conversation) => {
          const isActive = activeConversation === conversation.id;
          const hasDraft = Boolean(drafts[conversation.id]?.text?.trim());

          return (
            <TouchableOpacity
              key={conversation.id}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveConversation(conversation.id)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {conversation.name}
              </Text>
              {hasDraft && <View style={styles.draftIndicator} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Draft Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>
          Message in #{currentConversation?.name}
        </Text>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor="#999"
          value={currentDraftText}
          onChangeText={handleDraftChange}
          multiline
          textAlignVertical="top"
        />
      </View>

      {/* Send Button */}
      <TouchableOpacity
        style={[
          styles.sendButton,
          !currentDraftText.trim() && styles.sendButtonDisabled,
        ]}
        onPress={handleSend}
        disabled={!currentDraftText.trim()}
      >
        <Text
          style={[
            styles.sendButtonText,
            !currentDraftText.trim() && styles.sendButtonTextDisabled,
          ]}
        >
          Send Message
        </Text>
      </TouchableOpacity>

      {/* Debug View */}
      <View style={styles.debug}>
        <Text style={styles.debugTitle}>Debug: Draft States</Text>
        <ScrollView horizontal style={styles.debugScroll}>
          <Text style={styles.debugText}>
            {JSON.stringify(drafts, null, 2) || "{}"}
          </Text>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 50,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  connected: {
    backgroundColor: "#34C759",
  },
  disconnected: {
    backgroundColor: "#FF3B30",
  },
  statusText: {
    fontSize: 12,
    opacity: 0.6,
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    alignItems: "center",
    position: "relative",
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#007AFF",
  },
  tabText: {
    fontSize: 14,
    opacity: 0.6,
  },
  activeTabText: {
    color: "#007AFF",
    fontWeight: "600",
    opacity: 1,
  },
  draftIndicator: {
    position: "absolute",
    top: 8,
    right: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#FFB800",
  },
  inputContainer: {
    flex: 1,
    padding: 16,
  },
  label: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 120,
  },
  sendButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 14,
    marginHorizontal: 16,
    borderRadius: 8,
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#ccc",
  },
  sendButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  sendButtonTextDisabled: {
    color: "#999",
  },
  debug: {
    padding: 12,
    margin: 16,
    marginTop: 8,
    borderRadius: 8,
    maxHeight: 100,
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  debugTitle: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
  debugScroll: {
    flex: 1,
  },
  debugText: {
    fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace",
    fontSize: 10,
  },
});
