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
const SINGLE_LINE_HEIGHT = 24;

export default function PromptTextInput({
  value,
  onChangeText,
  onPress,
  onStop,
  isLoading = false,
}: PromptTextInputProps) {
  const [inputHeight, setInputHeight] = useState<number>(SINGLE_LINE_HEIGHT);

  const handleChangeText = (text: string) => {
    if (!text) {
      setInputHeight(SINGLE_LINE_HEIGHT);
    }
    onChangeText(text);
  };

  const clampedHeight = Math.min(
    Math.max(SINGLE_LINE_HEIGHT, inputHeight),
    MAX_INPUT_HEIGHT,
  );

  return (
    <View className="flex-col w-full rounded-3xl border border-core-stroke bg-core-input px-4 py-2.5">
      <ScrollView
        className="w-full"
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
          }}
          style={{ minHeight: SINGLE_LINE_HEIGHT, height: clampedHeight }}
          editable={!isLoading}
        />
      </ScrollView>

      <View className="mt-2 self-end">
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