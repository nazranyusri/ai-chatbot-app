import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MessageRole } from "../constants/message";
import type { Chat, Message } from "../schemas/messages";

const STORAGE_KEY = "chat-conversations";
const NEW_CHAT_TITLE = "New chat";
const MAX_TITLE_LENGTH = 48;

interface ChatStore {
  conversations: Chat[];
  hasHydrated: boolean;
  hydrationError: string | null;
  createConversation: () => string;
  addMessage: (
    conversationId: string,
    role: MessageRole,
    content: string,
  ) => void;
  deleteConversation: (conversationId: string) => void;
  setHasHydrated: () => void;
  setHydrationError: (message: string) => void;
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function createTitle(content: string) {
  const title = content.replace(/\s+/g, " ").trim();
  return title.length > MAX_TITLE_LENGTH
    ? `${title.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…`
    : title;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      conversations: [],
      hasHydrated: false,
      hydrationError: null,

      createConversation: () => {
        const now = new Date().toISOString();
        const conversation: Chat = {
          id: createId(),
          title: NEW_CHAT_TITLE,
          createdAt: now,
          updatedAt: now,
          messages: [],
        };

        set((state) => ({
          conversations: [conversation, ...state.conversations],
        }));

        return conversation.id;
      },

      addMessage: (conversationId, role, content) => {
        const normalizedContent = content.trim();
        if (!normalizedContent) return;

        set((state) => {
          const conversation = state.conversations.find(
            (item) => item.id === conversationId,
          );
          if (!conversation) {
            throw new Error(`Conversation "${conversationId}" was not found.`);
          }

          const now = new Date().toISOString();
          const message: Message = {
            id: createId(),
            conversationId,
            role,
            content: normalizedContent,
            status: "completed",
            createdAt: now,
          };
          const isFirstUserMessage =
            role === MessageRole.USER &&
            !conversation.messages.some(
              (existingMessage) => existingMessage.role === MessageRole.USER,
            );
          const updatedConversation: Chat = {
            ...conversation,
            title: isFirstUserMessage
              ? createTitle(normalizedContent)
              : conversation.title,
            updatedAt: now,
            messages: [...conversation.messages, message],
          };

          return {
            conversations: state.conversations
              .map((item) =>
                item.id === conversationId ? updatedConversation : item,
              )
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
          };
        });
      },

      deleteConversation: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.filter(
            (conversation) => conversation.id !== conversationId,
          ),
        })),

      setHasHydrated: () => set({ hasHydrated: true }),
      setHydrationError: (message) => set({ hydrationError: message }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ conversations: state.conversations }),
      onRehydrateStorage: () => (state, error) => {
        if (error) {
          state?.setHydrationError(
            error instanceof Error ? error.message : String(error),
          );
        }
        state?.setHasHydrated();
      },
    },
  ),
);
