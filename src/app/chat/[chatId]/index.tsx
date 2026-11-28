import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import ChatWrapper from "../../../components/customs/ChatWrapper";
import PromptTextInput from "../../../components/customs/PromptTextInput";
import Layout from "../../../components/Layout";
import { LOCAL_ASSISTANT_REPLY, MessageRole } from "../../../constants/message";
import { useChatStore } from "../../../stores/chat";
import BasicHeader from "../../../components/BasicHeader";
import ExceptionCard from "../../../components/ExceptionCard";

export default function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const [promptInput, setPromptInput] = useState("");
  const conversation = useChatStore((state) =>
    state.conversations.find((item) => item.id === chatId),
  );
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const addMessage = useChatStore((state) => state.addMessage);

  const onSubmitPrompt = () => {
    const content = promptInput.trim();
    if (!content || !conversation || !hasHydrated) return;

    addMessage(conversation.id, MessageRole.USER, content);
    addMessage(conversation.id, MessageRole.ASSISTANT, LOCAL_ASSISTANT_REPLY);
    setPromptInput("");
  };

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
          <Text className="mb-4 text-text-primary">
            This conversation could not be found.
          </Text>
          <Pressable
            className="rounded-full bg-accent-primary px-4 py-3"
            onPress={() => router.replace("/history")}
          >
            <Text className="font-semibold text-text-primary">
              Back to history
            </Text>
          </Pressable>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <BasicHeader defaultBackRoute="/history" title={conversation.title} />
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
            <ChatWrapper contexts={conversation.messages} />
          </View>
        </ScrollView>

        <View
          pointerEvents="box-none"
          className="absolute bottom-0 left-0 right-0 items-center pb-4"
        >
          <View className="w-full max-w-3xl">
            <PromptTextInput
              value={promptInput}
              onChangeText={setPromptInput}
              onPress={onSubmitPrompt}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Layout>
  );
}
