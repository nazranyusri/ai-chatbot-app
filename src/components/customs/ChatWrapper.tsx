import { Text, View } from "react-native";
import type { ComponentProps } from "react";
import { MessageStructure } from "../../schemas/messages";
import Card from "../Card";
import { MessageRole } from "../../constants/message";
import IconButton from "../IconButton";

interface ChatWrapperProps {
  contexts: MessageStructure;
}

interface Actionable {
  id: number;
  icon: ComponentProps<typeof IconButton>["icon"];
  onPress: () => void;
}

const userActionables: Actionable[] = [
  { id: 1, icon: "copy-outline", onPress: () => {} },
  { id: 2, icon: "pencil-outline", onPress: () => {} },
];

const assistantActionables: Actionable[] = [
  { id: 1, icon: "copy-outline", onPress: () => {} },
  { id: 2, icon: "sync", onPress: () => {} },
];

export default function ChatWrapper({ contexts }: ChatWrapperProps) {
  const renderUserMessage = (message: string) => (
    <View className="max-w-[75%] self-end">
      <Card className="bg-accent-primary">
        <Text className="text-text-primary">{message}</Text>
      </Card>
    </View>
  );

  const renderAssistantMessage = (message: string) => (
    <View className="max-w-[75%] self-start">
      <Text className="text-text-primary">{message}</Text>
    </View>
  );

  return contexts.map((context, index) => {
    const isUserMessage = context.role === MessageRole.USER;
    const renderMessage = isUserMessage
      ? renderUserMessage
      : renderAssistantMessage;
    const actionables = isUserMessage ? userActionables : assistantActionables;

    return (
      <View
        key={`${context.role}-${index}`}
        className={`${index < contexts.length - 1 ? "mb-8" : ""}`}
      >
        {renderMessage(context.content)}
        <View
          className={`flex-row gap-2 mt-2 ${isUserMessage ? "justify-end" : "justify-start"}`}
        >
          {actionables.map((actionable) => (
            <IconButton
              key={actionable.id}
              variant="ghost"
              icon={actionable.icon}
              iconSize={14}
              onPress={actionable.onPress}
            />
          ))}
        </View>
      </View>
    );
  });
}
