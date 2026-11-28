import { Text, View } from "react-native";
import PromptTextInput from "../components/customs/PromptTextInput";
import { useState } from "react";
import { router } from "expo-router";
import Layout from "../components/Layout";

export default function App() {
  const [promptText, setPromptText] = useState<string>("");

  const onSubmitPrompt = () => {
    setPromptText("");
    router.push({
      pathname: "/chat/[chatId]",
      params: { chatId: "1" },
    });
  };

  return (
    <Layout>
      <View className="flex-1 items-center justify-center">
        <View className="w-full max-w-3xl">
          <Text className="text-xl font-bold text-text-primary text-center mb-10">
            What’s on the agenda today?
          </Text>

          <PromptTextInput
            value={promptText}
            onChangeText={(text) => setPromptText(text)}
            onPress={onSubmitPrompt}
          />
        </View>
      </View>
    </Layout>
  );
}
