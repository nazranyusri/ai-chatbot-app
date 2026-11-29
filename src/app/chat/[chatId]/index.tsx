import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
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
import { LOCAL_ASSISTANT_REPLY, MessageRole } from "../../../constants/message";
import { useChatStore } from "../../../stores/chat";
import BasicHeader from "../../../components/BasicHeader";
import ExceptionCard from "../../../components/ExceptionCard";
import Button from "../../../components/Button";
import IconButton from "../../../components/IconButton";
import ActionDropdown from "../../../components/ActionDropdown";
import useConfirmationModal from "../../../hooks/useConfirmationModal";

export default function ChatScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();

  const [promptInput, setPromptInput] = useState("");

  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const conversation = useChatStore((state) =>
    state.conversations.find((item) => item.id === chatId),
  );
  const addMessage = useChatStore((state) => state.addMessage);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

  const { showModal, closeModal } = useConfirmationModal();

  const onSubmitPrompt = () => {
    const content = promptInput.trim();
    if (!content || !conversation || !hasHydrated) return;

    addMessage(conversation.id, MessageRole.USER, content);
    addMessage(conversation.id, MessageRole.ASSISTANT, LOCAL_ASSISTANT_REPLY);
    setPromptInput("");
  };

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
            />
          </View>
        </View>
      </Layout>
    );
  }

  return (
    <Layout>
      <BasicHeader
        defaultBackRoute="/history"
        title={conversation.title}
        rightElement={
          <View className="flex-row items-center gap-2">
            <IconButton
              variant="secondary"
              icon="create-outline"
              onPress={() => {
                router.push("/");
              }}
            />
            <ActionDropdown
              iconVariant="secondary"
              icon="dots-horizontal"
              iconProvider="MaterialCommunityIcons"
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
