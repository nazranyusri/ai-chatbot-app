import { useRef, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { BottomSheetModal } from "@gorhom/bottom-sheet";
import { LOCAL_ASSISTANT_REPLY, MessageRole } from "../../constants/message";
import type { Message } from "../../schemas/messages";
import { useChatStore } from "../../stores/chat";
import Card from "../Card";
import IconButton from "../IconButton";
import Button from "../Button";
import BottomModal from "../BottomModal";
import TextInput from "../TextInput";
import { MAX_INPUT_HEIGHT } from "./PromptTextInput";

interface ChatWrapperProps {
  contexts: Message[];
}

export default function ChatWrapper({ contexts }: ChatWrapperProps) {
  const bottomSheetRef = useRef<BottomSheetModal>(null);

  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  const [draftContent, setDraftContent] = useState<string>("");

  const addMessage = useChatStore((state) => state.addMessage);
  const editMessage = useChatStore((state) => state.editMessage);

  const openEditor = (message: Message) => {
    setEditingMessage(message);
    setDraftContent(message.content);
    bottomSheetRef.current?.present();
  };

  const saveEdit = () => {
    if (!editingMessage || !draftContent.trim()) return;

    editMessage(editingMessage.conversationId, editingMessage.id, draftContent);
    bottomSheetRef.current?.dismiss();
    addMessage(
      editingMessage.conversationId,
      MessageRole.ASSISTANT,
      LOCAL_ASSISTANT_REPLY,
    );
  };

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
        />
      </View>
    </View>
  );

  const renderAssistantMessage = (message: Message) => (
    <View className="max-w-[75%]">
      <Text className="text-text-primary">{message.content}</Text>
      <View className="flex-row gap-2 mt-2">
        <IconButton
          variant="ghost"
          icon="sync"
          iconSize={14}
          onPress={() => {}}
        />
      </View>
    </View>
  );

  return (
    <>
      {contexts.map((context, index) => {
        const isUserMessage = context.role === MessageRole.USER;
        const renderMessage = isUserMessage
          ? renderUserMessage
          : renderAssistantMessage;

        return (
          <View
            key={context.id}
            className={`${index < contexts.length - 1 ? "mb-8" : ""}`}
          >
            {renderMessage(context)}
          </View>
        );
      })}

      <BottomModal
        bottomSheetRef={bottomSheetRef}
        onDismiss={() => {
          setEditingMessage(null);
          setDraftContent("");
        }}
      >
        <View className="flex-1 rounded-2xl border border-core-stroke bg-core-input px-4 py-3 text-text-primary">
          <ScrollView
            className="flex-1"
            style={{ maxHeight: MAX_INPUT_HEIGHT }}
            showsVerticalScrollIndicator={false}
          >
            <TextInput
              placeholder={editingMessage?.content || ""}
              value={draftContent}
              onChangeText={setDraftContent}
              multiline
              style={{ height: MAX_INPUT_HEIGHT }}
            />
          </ScrollView>
        </View>

        <View className="mb-2">
          <Text className="text-xs text-text-secondary text-justify">
            Note: Your edited message will replace the original. All messages
            after it will be removed, and a new assistant response will be
            generated using your edited message and the conversation before it.
            Do you want to continue?
          </Text>
        </View>

        <View className="flex-row justify-end gap-3 pb-5">
          <Button
            variant="ghost"
            title="Cancel"
            onPress={() => bottomSheetRef.current?.dismiss()}
          />
          <Button
            title="Continue"
            onPress={saveEdit}
            disabled={
              !draftContent.trim() ||
              draftContent.trim() === editingMessage?.content
            }
          />
        </View>
      </BottomModal>
    </>
  );
}
