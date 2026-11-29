import { useState } from "react";
import { ScrollView, View } from "react-native";
import IconButton from "../IconButton";
import TextInput from "../TextInput";
import { isValidMessage } from "../../utils/validator";

interface PromptTextInputProps {
  value: string;
  onChangeText: (text: string) => void;
  onPress: () => void;
  onStop?: () => void;
  isLoading?: boolean;
}

export const MAX_INPUT_HEIGHT = 123;
const SINGLE_LINE_HEIGHT = 19;

export default function PromptTextInput({
  value,
  onChangeText,
  onPress,
  onStop,
  isLoading = false,
}: PromptTextInputProps) {
  const [inputHeight, setInputHeight] = useState<number>(SINGLE_LINE_HEIGHT);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  const handleChangeText = (text: string) => {
    if (!text) {
      setInputHeight(SINGLE_LINE_HEIGHT);
    }
    onChangeText(text);
  };

  return (
    <View
      className={`flex-1 ${isExpanded ? "" : "flex-row items-center gap-2"} rounded-2xl border border-core-stroke bg-core-input px-4 py-3 text-text-primary`}
    >
      <ScrollView
        className="flex-1"
        style={{ maxHeight: MAX_INPUT_HEIGHT }}
        showsVerticalScrollIndicator={false}
      >
        <TextInput
          placeholder="Ask me anything..."
          value={value}
          onChangeText={handleChangeText}
          multiline
          onContentSizeChange={(event) => {
            const contentHeight = event.nativeEvent.contentSize.height;
            setIsExpanded(contentHeight > SINGLE_LINE_HEIGHT);
            setInputHeight(Math.max(SINGLE_LINE_HEIGHT, contentHeight));
          }}
          style={{ height: inputHeight }}
          editable={!isLoading}
        />
      </ScrollView>
      <View className={`${isExpanded ? "self-end mt-4" : ""}`}>
        <IconButton
          variant="primary"
          icon={isLoading ? "stop-sharp" : "arrow-up-sharp"}
          onPress={() => {
            if (isLoading) {
              onStop?.();
              return;
            }

            onPress();
            setInputHeight(SINGLE_LINE_HEIGHT);
          }}
          disabled={!isValidMessage(value) && !isLoading}
          accessibilityLabel={
            isLoading ? "Stop response generation" : "Send message"
          }
          accessibilityHint={
            isLoading
              ? "Stops generation and keeps the response received so far"
              : "Sends your message to the assistant"
          }
        />
      </View>
    </View>
  );
}
