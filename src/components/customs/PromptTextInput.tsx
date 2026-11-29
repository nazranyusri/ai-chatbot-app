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

export const MAX_INPUT_HEIGHT = 120;
const SINGLE_LINE_HEIGHT = 20;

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
      setIsExpanded(false);
    }
    onChangeText(text);
  };

  const clampedHeight = Math.min(
    Math.max(SINGLE_LINE_HEIGHT, inputHeight),
    MAX_INPUT_HEIGHT,
  );

  return (
    <View
      className={`w-full rounded-3xl border border-core-stroke bg-core-input px-4 py-2.5 ${
        isExpanded ? "flex-col" : "flex-row items-center gap-2"
      }`}
    >
      <ScrollView
        className={isExpanded ? "w-full" : "min-w-0 flex-1"}
        style={{ maxHeight: MAX_INPUT_HEIGHT }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TextInput
          placeholder="Ask me anything..."
          value={value}
          onChangeText={handleChangeText}
          multiline
          onContentSizeChange={(event) => {
            const contentHeight = event.nativeEvent.contentSize.height;
            setInputHeight(contentHeight);
            setIsExpanded(contentHeight > SINGLE_LINE_HEIGHT + 6);
          }}
          style={{ height: clampedHeight }}
          editable={!isLoading}
        />
      </ScrollView>

      <View className={isExpanded ? "mt-2 self-end" : "shrink-0"}>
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
            setIsExpanded(false);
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
