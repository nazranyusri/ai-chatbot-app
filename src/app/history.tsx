import { router } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import Layout from "../components/Layout";
import { MessageRole } from "../constants/message";
import { useChatStore } from "../stores/chat";
import BasicHeader from "../components/BasicHeader";
import Card from "../components/Card";
import { useMemo } from "react";

export default function HistoryScreen() {
  const hasHydrated = useChatStore((state) => state.hasHydrated);
  const hydrationError = useChatStore((state) => state.hydrationError);
  const conversations = useChatStore((state) => state.conversations);

  const orderedConversations = useMemo(() => {
    return [...conversations].sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  }, [conversations]);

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
      <BasicHeader defaultBackRoute="/" />
      <View className="flex-1 w-full items-center">
        <View className="w-full max-w-3xl">
          {hydrationError && (
            <Text className="mb-4 text-text-error">
              Could not load saved chats: {hydrationError}
            </Text>
          )}

          {orderedConversations.length === 0 ? (
            <View className="flex-1 items-center justify-center">
              <Text className="mb-4 text-text-secondary">
                No saved conversations yet.
              </Text>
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
                      onPress={() => {
                        router.push({
                          pathname: "/chat/[chatId]",
                          params: { chatId: conversation.id },
                        });
                      }}
                    >
                      <View className="flex-row items-start justify-between gap-3">
                        <Text className="flex-1 font-semibold text-text-primary">
                          {conversation.title}
                        </Text>
                        <Text className="text-sm text-text-secondary">
                          {new Date(
                            conversation.updatedAt,
                          ).toLocaleDateString()}
                        </Text>
                      </View>
                      <Text
                        className="mt-2 text-text-secondary"
                        numberOfLines={2}
                      >
                        {preview}
                      </Text>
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
