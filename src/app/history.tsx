import { router } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import Layout from "../components/Layout";
import { MessageRole } from "../constants/message";
import { useChatStore } from "../stores/chat";
import BasicHeader from "../components/BasicHeader";
import Card from "../components/Card";
import { useMemo } from "react";
import ExceptionCard from "../components/ExceptionCard";
import Button from "../components/Button";
import ActionDropdown from "../components/ActionDropdown";

export default function HistoryScreen() {
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const conversations = useChatStore((state) => state.conversations);
  const deleteConversation = useChatStore((state) => state.deleteConversation);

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
      onPress: () => deleteConversation(conversationId),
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
    <Layout>
      <BasicHeader
        onBackPress={() => router.push("/")}
        defaultBackRoute="/"
        title="Chat history"
      />
      <View className="flex-1 w-full items-center">
        <View className="w-full max-w-3xl">
          {hydrationError && (
            <ExceptionCard
              title="Failed to load conversations"
              message="There was an error while loading your conversations. Please try again later"
            />
          )}

          {orderedConversations.length === 0 ? (
            <View>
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
                />
              </View>
            </View>
          ) : (
            <ScrollView
              className="w-full flex-1"
              contentContainerClassName="flex-grow w-full items-center"
              showsVerticalScrollIndicator={false}
            >
              <View className="w-full max-w-3xl">
                {orderedConversations.map((conversation) => {
                  const latestUserMessage = conversation.messages.findLast(
                    (message) => message.role === MessageRole.USER,
                  );
                  const preview =
                    latestUserMessage?.content ?? "No messages yet";

                  return (
                    <Card
                      key={conversation.id}
                      className="mb-4 rounded-2xl bg-transparent border border-core-stroke"
                    >
                      <View className="flex-row items-start gap-2">
                        <Pressable
                          className="flex-1"
                          onPress={() => openConversation(conversation.id)}
                          accessibilityRole="button"
                        >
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
                              options={dropdownOptions(conversation.id)}
                            />
                          </View>
                          <Text
                            className="mt-2 text-sm text-text-secondary"
                            numberOfLines={2}
                          >
                            {preview}
                          </Text>
                        </Pressable>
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
