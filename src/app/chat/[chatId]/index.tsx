import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useState } from "react";
import { MessageStructure } from "../../../schemas/messages";
import { MessageRole, mockMessages } from "../../../constants/message";
import Layout from "../../../components/Layout";
import ChatWrapper from "../../../components/customs/ChatWrapper";
import PromptTextInput from "../../../components/customs/PromptTextInput";

export default function ChatScreen() {
  const [messages, setMessages] = useState<MessageStructure>(mockMessages);
  const [promptText, setPromptText] = useState<string>("");

  const onSubmitPrompt = () => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    setMessages((prevMessages) => [
      ...prevMessages,
      { role: MessageRole.USER, content: trimmed },
    ]);
    setPromptText("");
  };

  return (
    <Layout>
      <KeyboardAvoidingView
        className="relative flex-1 w-full items-center"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          className="flex-1 w-full"
          contentContainerClassName="flex-grow w-full items-center pb-28"
          showsVerticalScrollIndicator={false}
        >
          <View className="w-full max-w-3xl">
            <ChatWrapper contexts={messages} />
          </View>
        </ScrollView>

        <View
          pointerEvents="box-none"
          className="absolute bottom-0 left-0 right-0 items-center"
        >
          <View className="w-full max-w-3xl">
            <PromptTextInput
              value={promptText}
              onChangeText={(text) => setPromptText(text)}
              onPress={onSubmitPrompt}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Layout>
  );
}
