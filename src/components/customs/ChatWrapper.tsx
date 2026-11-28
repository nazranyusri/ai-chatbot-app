import { Text, View } from "react-native";
import { MessageStructure } from "../../schemas/messages";
import Card from "../Card";
import { MessageRole } from "../../constants/message";

interface ChatWrapperProps {
  contexts: MessageStructure;
}

const renderUserMessage = (message: string) => (
  <Card className="max-w-[75%] self-end bg-accent-primary">
    <Text className="text-text-primary">{message}</Text>
  </Card>
);

const renderAssistantMessage = (message: string) => (
  <View className="max-w-[75%] self-start">
    <Text className="text-text-primary">{message}</Text>
  </View>
);

export default function ChatWrapper({ contexts }: ChatWrapperProps) {
  return contexts.map((context, index) => {
    const isUserMessage = context.role === MessageRole.USER;
    const renderMessage = isUserMessage
      ? renderUserMessage
      : renderAssistantMessage;

    return (
      <View
        key={`${context.role}-${index}`}
        className={`${index < contexts.length - 1 ? "mb-8" : ""}`}
      >
        {renderMessage(context.content)}
      </View>
    );
  });
}
