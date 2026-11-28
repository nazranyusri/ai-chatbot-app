import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Layout from "../components/Layout";
import PromptTextInput from "../components/customs/PromptTextInput";
import { LOCAL_ASSISTANT_REPLY, MessageRole } from "../constants/message";
import { useChatStore } from "../stores/chat";
import BasicHeader from "../components/BasicHeader";

export default function App() {
  // State declarations
  const [promptInput, setPromptInput] = useState<string>("");

  // Store declaration
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const createConversation = useChatStore((state) => state.createConversation);
  const addMessage = useChatStore((state) => state.addMessage);

  // Handle submit prompt and create new conversation
  const onSubmitPrompt = () => {
    const content = promptInput.trim();
    if (!content || !hasHydrated) return;

    const conversationId = createConversation();
    addMessage(conversationId, MessageRole.USER, content);
    addMessage(conversationId, MessageRole.ASSISTANT, LOCAL_ASSISTANT_REPLY);
    setPromptInput("");
    router.push({
      pathname: "/chat/[chatId]",
      params: { chatId: conversationId },
    });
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
      <BasicHeader
        requireBackButton={false}
        defaultBackRoute="/"
        rightElement={
          <Pressable
            className="rounded-full border border-core-stroke px-4 py-2 justify-end"
            onPress={() => router.push("/history")}
          >
            <Text className="text-text-primary">History</Text>
          </Pressable>
        }
      />
      <View className="flex-1 w-full items-center justify-center">
        <View className="w-full max-w-3xl">
          <Text className="mb-10 text-center text-xl font-bold text-text-primary">
            What’s on the agenda today?
          </Text>
          {hydrationError && (
            <Text className="mb-4 text-text-error">
              Could not load saved chats: {hydrationError}
            </Text>
          )}
          <PromptTextInput
            value={promptInput}
            onChangeText={setPromptInput}
            onPress={onSubmitPrompt}
          />
        </View>
      </View>
    </Layout>
  );
}
