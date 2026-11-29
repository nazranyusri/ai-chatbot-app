import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Text,
  TouchableWithoutFeedback,
  View,
} from "react-native";
import Layout from "../components/Layout";
import PromptTextInput from "../components/customs/PromptTextInput";
import { MessageRole } from "../constants/message";
import { useChatStore } from "../stores/chat";
import BasicHeader from "../components/BasicHeader";
import Button from "../components/Button";
import ExceptionCard from "../components/ExceptionCard";
import useConfirmationModal from "../hooks/useConfirmationModal";
import Switch from "../components/Switch";

export default function App() {
  // State declarations
  const [promptInput, setPromptInput] = useState<string>("");

  // Store declaration
  const useRealAI = useChatStore((state) => state.useRealAI);
  const setUseRealAI = useChatStore((state) => state.setUseRealAI);
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const createConversation = useChatStore((state) => state.createConversation);
  const addMessageToStore = useChatStore((state) => state.addMessage);
  const { showModal, closeModal } = useConfirmationModal();

  // Function declaration
  const onSubmitPrompt = () => {
    const content = promptInput.trim();
    if (!content || !hasHydrated) return;

    try {
      const conversationId = createConversation();
      addMessageToStore(conversationId, MessageRole.USER, content);
      setPromptInput("");
      router.push({
        pathname: "/chat/[chatId]",
        params: { chatId: conversationId, autoSend: "true" },
      });
    } catch (error) {
      showModal({
        title: "Couldn't start a new chat",
        description:
          error instanceof Error
            ? error.message
            : "The chat could not be started.",
        onCancelLabel: "Close",
        onSubmitLabel: "OK",
        onCancel: closeModal,
      });
    }
  };

  if (!hasHydrated) {
    return (
      <Layout>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#3182CE" />
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <View className="flex-1" testID="keyboard-dismiss-area">
          <BasicHeader
            requireBackButton={false}
            defaultBackRoute="/"
            rightElement={
              <Button
                variant="outline"
                title="History"
                onPress={() => router.push("/history")}
                accessibilityLabel="View chat history"
                accessibilityHint="Navigates to the history screen to view past conversations"
              />
            }
          />
          <KeyboardAvoidingView className="flex-1" behavior="padding">
            <View className="flex-1 w-full items-center justify-center">
              <View className="w-full max-w-3xl">
                <Text className="mb-10 text-center text-xl font-bold text-text-primary">
                  What’s on the agenda today?
                </Text>
                {hydrationError && (
                  <ExceptionCard
                    title="Failed to load conversations"
                    message="There was an error while loading your conversations. Please try again later"
                  />
                )}
                <PromptTextInput
                  value={promptInput}
                  onChangeText={setPromptInput}
                  onPress={onSubmitPrompt}
                />
                <View className="mt-8 flex-row items-center justify-center gap-2">
                  <Text className="text-text-primary text-base">
                    Connect to the AI provider for real responses
                  </Text>
                  <Switch value={useRealAI} onValueChange={setUseRealAI} />
                </View>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Layout>
  );
}
