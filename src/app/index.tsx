import { Text, View } from "react-native";
import Layout from "../components/Layout";
import PromptTextInput from "../components/customs/PromptTextInput";
import { useState } from "react";

export default function App() {
  const [promptText, setPromptText] = useState<string>("");

  return (
    <Layout>
      <View className="flex-1 items-center justify-center">
        <Text className="text-xl font-bold text-text-primary mb-10">
          What’s on the agenda today?
        </Text>
        <View className="w-full max-w-xl">
          <PromptTextInput
            onChangeText={(text) => setPromptText(text)}
            value={promptText}
          />
        </View>
      </View>
    </Layout>
  );
}
