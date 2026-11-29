import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from "react-native";
import ChatWrapper from "../../../components/customs/ChatWrapper";
import PromptTextInput from "../../../components/customs/PromptTextInput";
import Layout from "../../../components/Layout";
import { MessageRole } from "../../../constants/message";
import { useChatStore } from "../../../stores/chat";
import BasicHeader from "../../../components/BasicHeader";
import ExceptionCard from "../../../components/ExceptionCard";
import Button from "../../../components/Button";
import IconButton from "../../../components/IconButton";
import ActionDropdown from "../../../components/ActionDropdown";
import useConfirmationModal from "../../../hooks/useConfirmationModal";
import { useChat } from "../../../hooks/useChat";
import type { AIRequest } from "../../../schemas/messages";
import {
  createRetryRequest,
  getConversationOrThrow,
} from "../../../utils/chat";

export default function ChatScreen() {
  // Init
  const { chatId, autoSend } = useLocalSearchParams<{
    chatId: string;
    autoSend?: string;
  }>();
  const replyRef = useRef("");
  const initialSendHandledRef = useRef(false);

  // State declaration
  const [promptInput, setPromptInput] = useState("");
  const [streamingReply, setStreamingReply] = useState("");

  // Store declaration
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const conversation = useChatStore((state) =>
    state.conversations.find((item) => item.id === chatId),
  );
  const addMessage = useChatStore((state) => state.addMessage);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

  // Hook declaration
  const { sendMessage, isPending, stopPrompt } = useChat({
    onToken: (token) => {
      replyRef.current += token;
      setStreamingReply((current) => current + token);
    },
    onComplete: () => {
      addMessage(chatId, MessageRole.ASSISTANT, replyRef.current);
      replyRef.current = "";
      setStreamingReply("");
    },
    onStopped: () => {
      addMessage(chatId, MessageRole.ASSISTANT, replyRef.current, "stopped");
      replyRef.current = "";
      setStreamingReply("");
    },
    onError: () => {
      addMessage(chatId, MessageRole.ASSISTANT, replyRef.current, "failed");
      replyRef.current = "";
      setStreamingReply("");
    },
  });

  // Function declaration
  const startRequest = useCallback(
    (request: AIRequest) => {
      replyRef.current = "";
      setStreamingReply("");
      sendMessage(request);
    },
    [sendMessage],
  );

  const sendStoredConversation = useCallback(
    (conversationId: string) => {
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
    },
    [startRequest],
  );

  const retryFailedMessage = useCallback(
    (messageId: string) => {
      const latestConversation = getConversationOrThrow(
        useChatStore.getState().conversations,
        chatId,
      );

      const { conversationID, messages } = createRetryRequest(
        latestConversation,
        messageId,
      );
      startRequest({ conversationID, messages });
    },
    [chatId, startRequest],
  );

  const onSubmitPrompt = () => {
    const content = promptInput.trim();
    if (!content || !conversation || !hasHydrated || isPending) return;

    addMessage(conversation.id, MessageRole.USER, content);
    sendStoredConversation(conversation.id);

    setPromptInput("");
  };

  // Effect declaration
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

  // Modal declaration
  const { showModal, closeModal } = useConfirmationModal();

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
            deleteConversation(conversationId);
            closeModal();
            router.push({
              pathname: "/history",
            });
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

  if (!conversation) {
    return (
      <Layout>
        <View className="flex-1 items-center justify-center">
          <ExceptionCard
            title="Conversation not found"
            message="The conversation you are looking for does not exist or has been deleted"
          />
          <View className="self-center mt-8">
            <Button
              title="Start new chat"
              onPress={() => {
                router.push("/");
              }}
              accessibilityLabel="Start a new chat"
              accessibilityHint="Navigates to the home screen to start a new chat"
            />
          </View>
        </View>
      </Layout>
    );
  }

  return (
    <Layout className="pb-0">
      <BasicHeader
        defaultBackRoute="/history"
        title={conversation.title}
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
              accessibilityLabel={`Actions for ${conversation.title}`}
              accessibilityHint="Opens conversation actions"
              options={dropdownOptions(conversation.id)}
            />
          </View>
        }
      />
      <KeyboardAvoidingView
        className="relative flex-1 w-full items-center"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {hydrationError && (
          <ExceptionCard
            title="Failed to load conversations"
            message="There was an error while loading your conversations. Please try again later"
          />
        )}

        <ScrollView
          className="w-full flex-1"
          contentContainerClassName="flex-grow w-full items-center pb-40"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full max-w-3xl">
            <ChatWrapper
              contexts={conversation}
              streamingReply={streamingReply}
              isSending={isPending}
              onResend={sendStoredConversation}
              onRetry={retryFailedMessage}
            />
          </View>
        </ScrollView>

        <View
          pointerEvents="box-none"
          className="absolute bottom-0 left-0 right-0 items-center"
        >
          <View className="w-full max-w-3xl pb-6">
            <PromptTextInput
              value={promptInput}
              onChangeText={setPromptInput}
              onPress={onSubmitPrompt}
              onStop={stopPrompt}
              isLoading={isPending}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Layout>
  );
}
