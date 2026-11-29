import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { MessageRole, STORAGE_KEY } from "../constants/message";
import type { Chat, MessageStatus } from "../schemas/messages";
import {
  appendMessageToConversation,
  createConversation,
  editMessageInConversation,
  getConversationOrThrow,
} from "../utils/chat";

interface ChatStore {
  conversations: Chat[];
  useRealAI: boolean;
  hasHydrated: boolean;
  hydrationError: string | null;
  setUseRealAI: (useRealAI: boolean) => void;
  createConversation: () => string;
  deleteConversation: (conversationId: string) => void;
  addMessage: (
    conversationId: string,
    role: MessageRole,
    content: string,
    status?: MessageStatus,
  ) => void;
  editMessage: (
    conversationId: string,
    messageId: string,
    newContent: string,
  ) => void;
  setHasHydrated: () => void;
  setHydrationError: (message: string) => void;
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set) => ({
      useRealAI: false,
      conversations: [],
      hasHydrated: false,
      hydrationError: null,

      setUseRealAI: (useRealAI) => set({ useRealAI }),

      createConversation: () => {
        const conversation = createConversation();

        set((state) => ({
          conversations: [conversation, ...state.conversations],
        }));

        return conversation.id;
      },

      deleteConversation: (conversationId) =>
        set((state) => ({
          conversations: state.conversations.filter(
            (conversation) => conversation.id !== conversationId,
          ),
        })),

      addMessage: (conversationId, role, content, status = "completed") => {
        const normalizedContent = content.trim();
        if (!normalizedContent && status !== "failed") return;

        set((state) => {
          const conversation = getConversationOrThrow(
            state.conversations,
            conversationId,
          );

          const updatedConversation = appendMessageToConversation(
            conversation,
            role,
            normalizedContent,
            status,
          );

          return {
            conversations: state.conversations
              .map((item) =>
                item.id === conversationId ? updatedConversation : item,
              )
              .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
          };
        });
      },

      editMessage: (conversationId, messageId, newContent) => {
        const normalizedContent = newContent.trim();
        if (!normalizedContent) return;

        set((state) => {
          const conversation = getConversationOrThrow(
            state.conversations,
            conversationId,
          );

          const updatedConversation = editMessageInConversation(
            conversation,
            messageId,
            normalizedContent,
          );

          return {
            conversations: state.conversations.map((item) =>
              item.id === conversationId ? updatedConversation : item,
            ),
          };
        });
      },

      setHasHydrated: () => set({ hasHydrated: true }),

      setHydrationError: (message) => set({ hydrationError: message }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        conversations: state.conversations,
        useRealAI: state.useRealAI,
      }),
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
