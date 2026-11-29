import { useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { BottomSheetModal, BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { MessageRole } from "../../constants/message";
import type { Chat, Message } from "../../schemas/messages";
import { useChatStore } from "../../stores/chat";
import Card from "../Card";
import IconButton from "../IconButton";
import Button from "../Button";
import BottomModal from "../BottomModal";
import { MAX_INPUT_HEIGHT } from "./PromptTextInput";

interface ChatWrapperProps {
  contexts: Chat;
  streamingReply: string;
  isSending: boolean;
  onResend: (conversationId: string) => void;
  onRetry: (messageId: string) => void;
  onEditError: (message: string) => void;
}

export default function ChatWrapper({
  contexts,
  streamingReply,
  isSending,
  onResend,
  onRetry,
  onEditError,
}: ChatWrapperProps) {
  // Init
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  // State declaration
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [draftContent, setDraftContent] = useState<string>("");

  // Store declaration
  const editMessage = useChatStore((state) => state.editMessage);

  // Function declaration
  const openEditor = (message: Message) => {
    setEditingMessage(message);
    setDraftContent(message.content);
    bottomSheetRef.current?.present();
  };

  const saveEdit = () => {
    bottomSheetRef.current?.dismiss();

    if (!editingMessage || !draftContent.trim() || isSending) return;

    try {
      editMessage(
        editingMessage.conversationId,
        editingMessage.id,
        draftContent,
      );
    } catch (error) {
      onEditError(
        error instanceof Error
          ? error.message
          : "The message could not be edited.",
      );
      return;
    }

    onResend(contexts.id);
  };

  const latestMessage = contexts.messages[contexts.messages.length - 1];
  const canRetryLatestMessage =
    latestMessage?.role === MessageRole.ASSISTANT &&
    latestMessage.status === "failed";

  const displayedMessages = streamingReply
    ? [
        ...contexts.messages,
        {
          id: `${contexts.id}-streaming-assistant`,
          conversationId: contexts.id,
          role: MessageRole.ASSISTANT,
          content: streamingReply,
          status: "streaming" as const,
          createdAt: contexts.updatedAt,
        },
      ]
    : contexts.messages;

  const renderUserMessage = (message: Message) => (
    <View className="max-w-[75%] self-end">
      <Card className="bg-accent-primary">
        <Text className="text-text-primary">{message.content}</Text>
      </Card>
      <View className="flex-row gap-2 mt-2 justify-end">
        <IconButton
          variant="ghost"
          icon="pencil-outline"
          iconSize={14}
          onPress={() => openEditor(message)}
          accessibilityLabel="Edit message"
          accessibilityHint="Opens the editor for this message"
        />
      </View>
    </View>
  );

  const renderAssistantMessage = (message: Message) => (
    <View className="max-w-[75%]">
      <Text className="text-text-primary">{message.content}</Text>
      {message.status === "stopped" && (
        <Text className="mt-2 text-sm text-text-secondary">
          Response stopped
        </Text>
      )}
      {message.status === "failed" && (
        <View className="mt-2">
          <Text className="mb-2 text-sm text-text-secondary">
            Response failed. Please try again.
          </Text>
          {canRetryLatestMessage && message.id === latestMessage?.id && (
            <Button
              title="Retry"
              onPress={() => onRetry(message.id)}
              disabled={isSending}
              accessibilityLabel="Retry message"
              accessibilityHint="Attempts to resend the failed message"
            />
          )}
        </View>
      )}
    </View>
  );

  return (
    <>
      {displayedMessages.map((context, index) => {
        const isUserMessage = context.role === MessageRole.USER;
        const renderMessage = isUserMessage
          ? renderUserMessage
          : renderAssistantMessage;

        return (
          <View
            key={context.id}
            className={`${index < displayedMessages.length - 1 ? "mb-8" : ""}`}
          >
            {renderMessage(context)}
          </View>
        );
      })}

      {isSending && !streamingReply && (
        <View className="max-w-[75%] flex-row items-center gap-2 py-2">
          <ActivityIndicator size="small" color="#EAECEF" />
          <Text className="text-text-secondary">Thinking…</Text>
        </View>
      )}

      <BottomModal
        bottomSheetRef={bottomSheetRef}
        onDismiss={() => {
          setEditingMessage(null);
          setDraftContent("");
        }}
      >
        <View className="flex-1 justify-between">
          <View>
            <View className="rounded-2xl border border-core-stroke bg-core-input px-4 py-3">
              <BottomSheetTextInput
                placeholder={editingMessage?.content || ""}
                placeholderTextColor="#FFFFFF"
                value={draftContent}
                onChangeText={setDraftContent}
                multiline
                style={{
                  maxHeight: MAX_INPUT_HEIGHT,
                  minHeight: 80,
                  color: "#FFFFFF",
                  textAlignVertical: "top",
                }}
              />
            </View>

            <Text className="text-xs text-text-secondary text-justify mt-4">
              Note: Your edited message will replace the original. All messages
              after it will be removed, and a new assistant response will be
              generated using your edited message and the conversation before
              it. Do you want to continue?
            </Text>
          </View>

          <View className="flex-row justify-end gap-3 pt-4">
            <Button
              variant="ghost"
              title="Cancel"
              onPress={() => bottomSheetRef.current?.dismiss()}
              accessibilityLabel="Cancel edit"
              accessibilityHint="Closes the editor without saving changes"
            />
            <Button
              title="Continue"
              onPress={saveEdit}
              disabled={
                isSending ||
                !draftContent.trim() ||
                draftContent.trim() === editingMessage?.content
              }
              accessibilityLabel="Continue with edit"
              accessibilityHint="Saves the edited message and generates a new assistant response"
            />
          </View>
        </View>
      </BottomModal>
    </>
  );
}
