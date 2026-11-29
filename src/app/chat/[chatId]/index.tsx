import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  View,
} from "react-native";
import ChatWrapper from "../../../components/customs/ChatWrapper";
import PromptTextInput from "../../../components/customs/PromptTextInput";
import Layout from "../../../components/Layout";
import { useChatStore } from "../../../stores/chat";
import BasicHeader from "../../../components/BasicHeader";
import ExceptionCard from "../../../components/ExceptionCard";
import IconButton from "../../../components/IconButton";
import ActionDropdown from "../../../components/ActionDropdown";
import useConfirmationModal from "../../../hooks/useConfirmationModal";
import { useChat } from "../../../hooks/useChat";
import { mockResponse, MessageRole } from "../../../constants/message";
import type { AIRequest } from "../../../schemas/messages";
import {
  createRetryRequest,
  getConversationOrThrow,
} from "../../../utils/chat";

function getErrorDescription(error: unknown) {
  return error instanceof Error
    ? error.message
    : "The action could not be completed.";
}

export default function ChatScreen() {
  // Init
  const { chatId, autoSend } = useLocalSearchParams<{
    chatId: string;
    autoSend?: string;
  }>();
  const replyRef = useRef("");
  const initialSendHandledRef = useRef(false);
  const mockResponseActiveRef = useRef(false);
  const isLeavingForHistoryRef = useRef(false);
  const mockResponseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  // State declaration
  const [promptInput, setPromptInput] = useState("");
  const [streamingReply, setStreamingReply] = useState("");
  const [isMockPending, setIsMockPending] = useState(false);

  // Store declaration
  const useRealAI = useChatStore((state) => state.useRealAI);
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const conversation = useChatStore((state) =>
    state.conversations.find((item) => item.id === chatId),
  );
  const addMessageToStore = useChatStore((state) => state.addMessage);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

  // Modal declaration
  const { showModal, closeModal } = useConfirmationModal();

  const showActionError = useCallback(
    (title: string, description: string) => {
      showModal({
        title,
        description,
        onCancelLabel: "Close",
        onSubmitLabel: "OK",
        onCancel: closeModal,
      });
    },
    [closeModal, showModal],
  );

  // Hook declaration
  const { sendMessage, isPending, stopPrompt } = useChat({
    onToken: (token) => {
      replyRef.current += token;
      setStreamingReply((current) => current + token);
    },
    onComplete: () => {
      addAssistantMessage(replyRef.current);
      replyRef.current = "";
      setStreamingReply("");
    },
    onStopped: () => {
      addAssistantMessage(replyRef.current, "stopped");
      replyRef.current = "";
      setStreamingReply("");
    },
    onError: () => {
      addAssistantMessage(replyRef.current, "failed");
      replyRef.current = "";
      setStreamingReply("");
    },
  });
  const isSending = isPending || isMockPending;

  // Function declaration
  const addAssistantMessage = useCallback(
    (content: string, status?: "failed" | "stopped") => {
      try {
        addMessageToStore(chatId, MessageRole.ASSISTANT, content, status);
      } catch (error) {
        showActionError(
          "Couldn't save the response",
          getErrorDescription(error),
        );
      }
    },
    [addMessageToStore, chatId, showActionError],
  );

  const onSubmitPrompt = () => {
    const content = promptInput.trim();
    if (!content || !conversation || !hasHydrated || isSending) return;

    try {
      addMessageToStore(conversation.id, MessageRole.USER, content);
      sendStoredConversation(conversation.id);
      setPromptInput("");
    } catch (error) {
      showActionError("Couldn't send your message", getErrorDescription(error));
    }
  };

  const handleEditError = (message: string) => {
    showActionError("Couldn't edit message", message);
  };

  const getMockResponse = useCallback(
    (response: string) => {
      const words = response.trim().split(/\s+/);
      const chunks: string[] = [];

      for (let index = 0; index < words.length; index += 3) {
        const chunk = words.slice(index, index + 3).join(" ");
        chunks.push(index + 3 < words.length ? `${chunk} ` : chunk);
      }

      replyRef.current = "";
      setStreamingReply("");
      setIsMockPending(true);
      mockResponseActiveRef.current = true;

      let chunkIndex = 0;
      const streamNextChunk = () => {
        if (!mockResponseActiveRef.current) return;

        if (chunkIndex >= chunks.length) {
          mockResponseActiveRef.current = false;
          mockResponseTimeoutRef.current = null;
          addAssistantMessage(replyRef.current);
          replyRef.current = "";
          setStreamingReply("");
          setIsMockPending(false);
          return;
        }

        replyRef.current += chunks[chunkIndex];
        setStreamingReply(replyRef.current);
        chunkIndex += 1;
        mockResponseTimeoutRef.current = setTimeout(streamNextChunk, 80);
      };

      streamNextChunk();
    },
    [addAssistantMessage],
  );

  const startRequest = useCallback(
    (request: AIRequest) => {
      if (!useRealAI) {
        const response =
          mockResponse[Math.floor(Math.random() * mockResponse.length)];

        getMockResponse(response);
        return;
      }

      replyRef.current = "";
      setStreamingReply("");
      sendMessage(request);
    },
    [sendMessage, getMockResponse, useRealAI],
  );

  const sendStoredConversation = useCallback(
    (conversationId: string) => {
      try {
        const latestConversation = getConversationOrThrow(
          useChatStore.getState().conversations,
          conversationId,
        );

        startRequest({
          conversationID: latestConversation.id,
          messages: latestConversation.messages.map(({ role, content }) => ({
            role,
            content,
          })),
        });
      } catch (error) {
        showActionError(
          "Couldn't open this conversation",
          getErrorDescription(error),
        );
      }
    },
    [showActionError, startRequest],
  );

  const stopResponse = () => {
    if (!mockResponseActiveRef.current) {
      stopPrompt();
      return;
    }

    mockResponseActiveRef.current = false;
    if (mockResponseTimeoutRef.current !== null) {
      clearTimeout(mockResponseTimeoutRef.current);
      mockResponseTimeoutRef.current = null;
    }
    setIsMockPending(false);
    if (replyRef.current) {
      addAssistantMessage(replyRef.current, "stopped");
    }
    replyRef.current = "";
    setStreamingReply("");
  };

  const retryFailedMessage = useCallback(
    (messageId: string) => {
      try {
        const latestConversation = getConversationOrThrow(
          useChatStore.getState().conversations,
          chatId,
        );

        const { conversationID, messages } = createRetryRequest(
          latestConversation,
          messageId,
        );
        startRequest({ conversationID, messages });
      } catch (error) {
        showActionError(
          "Couldn't retry this response",
          getErrorDescription(error),
        );
      }
    },
    [chatId, showActionError, startRequest],
  );

  // Effect declaration
  useEffect(
    () => () => {
      mockResponseActiveRef.current = false;
      if (mockResponseTimeoutRef.current !== null) {
        clearTimeout(mockResponseTimeoutRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (
      autoSend !== "true" ||
      !hasHydrated ||
      !conversation ||
      initialSendHandledRef.current
    ) {
      return;
    }

    initialSendHandledRef.current = true;
    sendStoredConversation(conversation.id);
  }, [autoSend, conversation, hasHydrated, sendStoredConversation]);

  useEffect(() => {
    if (!hasHydrated || conversation || isLeavingForHistoryRef.current) return;

    isLeavingForHistoryRef.current = true;
    router.replace("/history");
  }, [conversation, hasHydrated]);

  const dropdownOptions = (conversationId: string) => [
    {
      label: "Delete",
      destructive: true,
      onPress: () => {
        showModal({
          title: "Delete conversation",
          description:
            "Are you sure you want to delete this conversation? This action cannot be undone",
          onCancelLabel: "Cancel",
          onCancel: () => {
            closeModal();
          },
          onSubmitLabel: "Delete",
          onSubmit: () => {
            isLeavingForHistoryRef.current = true;
            closeModal();
            router.replace("/history");
            deleteConversation(conversationId);
          },
        });
      },
    },
  ];

  if (!hasHydrated) {
    return (
      <Layout>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#EAECEF" />
        </View>
      </Layout>
    );
  }

  return (
    <Layout className="pb-0">
      <BasicHeader
        defaultBackRoute="/history"
        title={conversation?.title ?? "Conversation"}
        rightElement={
          <View className="flex-row items-center gap-2">
            <IconButton
              variant="secondary"
              icon="create-outline"
              accessibilityLabel="Start a new chat"
              accessibilityHint="Opens a blank conversation"
              onPress={() => {
                router.push("/");
              }}
            />
            <ActionDropdown
              iconVariant="secondary"
              icon="dots-horizontal"
              iconProvider="MaterialCommunityIcons"
              accessibilityLabel={`Actions for ${conversation?.title ?? "Conversation"}`}
              accessibilityHint="Opens conversation actions"
              options={dropdownOptions(conversation?.id ?? "")}
            />
          </View>
        }
      />

      <KeyboardAvoidingView
        className="w-full flex-1 items-center"
        behavior="padding"
      >
        {hydrationError && (
          <View className="w-full max-w-3xl px-4 pt-2">
            <ExceptionCard
              title="Failed to load conversations"
              message="There was an error while loading your conversations. Please try again later"
            />
          </View>
        )}

        <ScrollView
          className="w-full flex-1"
          contentContainerClassName="flex-grow w-full items-center px-4 pb-6"
          showsVerticalScrollIndicator={false}
        >
          {conversation && (
            <View className="w-full max-w-3xl">
              <ChatWrapper
                contexts={conversation}
                streamingReply={streamingReply}
                isSending={isSending}
                onResend={sendStoredConversation}
                onRetry={retryFailedMessage}
                onEditError={handleEditError}
              />
            </View>
          )}
        </ScrollView>

        <View className="w-full max-w-3xl pb-10">
          <PromptTextInput
            value={promptInput}
            onChangeText={setPromptInput}
            onPress={onSubmitPrompt}
            onStop={stopResponse}
            isLoading={isSending}
          />
        </View>
      </KeyboardAvoidingView>
    </Layout>
  );
}
