import { router } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import Layout from "../components/Layout";
import { MessageRole } from "../constants/message";
import { useChatStore } from "../stores/chat";
import BasicHeader from "../components/BasicHeader";
import Card from "../components/Card";
import { useMemo } from "react";
import ExceptionCard from "../components/ExceptionCard";
import Button from "../components/Button";
import ActionDropdown from "../components/ActionDropdown";
import useConfirmationModal from "../hooks/useConfirmationModal";

export default function HistoryScreen() {
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const conversations = useChatStore((state) => state.conversations);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

  const { showModal } = useConfirmationModal();

  const orderedConversations = useMemo(() => {
    return [...conversations].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }, [conversations]);

  const openConversation = (conversationId: string) => {
    router.push({
      pathname: "/chat/[chatId]",
      params: { chatId: conversationId },
    });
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
          onCancel: () => {},
          onSubmitLabel: "Delete",
          onSubmit: () => {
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
          <ActivityIndicator color="#3182CE" />
        </View>
      </Layout>
    );
  }

  return (
    <Layout className="pb-0">
      <BasicHeader
        onBackPress={() => router.push("/")}
        defaultBackRoute="/"
        title="Chat history"
      />
      <View className="flex-1 w-full items-center">
        <View className="flex-1 w-full max-w-3xl">
          {hydrationError && (
            <View className="pb-6">
              <ExceptionCard
                title="Failed to load conversations"
                message="There was an error while loading your conversations. Please try again later"
              />
            </View>
          )}

          {orderedConversations.length === 0 ? (
            <View className="pb-6">
              <ExceptionCard
                title="No recent conversations"
                message="Start a new chat to see your conversation history here."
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
          ) : (
            <ScrollView
              className="w-full flex-1"
              contentContainerClassName="flex-grow w-full items-center pb-6"
              showsVerticalScrollIndicator={false}
            >
              <View className="w-full max-w-3xl">
                {orderedConversations.map((conversation, index) => {
                  const latestUserMessage = conversation.messages.findLast(
                    (message) => message.role === MessageRole.USER,
                  );
                  const preview =
                    latestUserMessage?.content ?? "No messages yet";

                  return (
                    <Card
                      key={conversation.id}
                      className={`${index < orderedConversations.length - 1 ? "mb-4" : ""} rounded-2xl bg-transparent border border-core-stroke`}
                      onPress={() => openConversation(conversation.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${conversation.title}. ${preview}`}
                      accessibilityHint="Opens this conversation"
                    >
                      <View className="gap-2">
                        <View className="flex-row items-baseline justify-between gap-3">
                          <Text
                            className="flex-1 text-base font-semibold text-text-primary"
                            numberOfLines={1}
                          >
                            {conversation.title}
                          </Text>
                          <ActionDropdown
                            iconVariant="ghost"
                            icon="dots-horizontal"
                            iconProvider="MaterialCommunityIcons"
                            accessibilityLabel={`Actions for ${conversation.title}`}
                            accessibilityHint="Opens conversation actions"
                            options={dropdownOptions(conversation.id)}
                          />
                        </View>
                        <Text
                          className="mt-2 text-sm text-text-secondary"
                          numberOfLines={2}
                        >
                          {preview}
                        </Text>
                      </View>
                    </Card>
                  );
                })}
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Layout>
  );
}
