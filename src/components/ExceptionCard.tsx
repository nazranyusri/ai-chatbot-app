import { Ionicons } from "@expo/vector-icons";
import Card from "./Card";
import { Text, View } from "react-native";

interface ExceptionCardProps {
  title?: string;
  message?: string;
}

export default function ExceptionCard({ title, message }: ExceptionCardProps) {
  return (
    <Card className="rounded-2xl bg-transparent border border-core-stroke">
      <View className=" items-center mb-4">
        <Ionicons name="warning-outline" size={50} color="#F6465D" />
      </View>
      <Text className="text-text-primary font-semibold text-base text-center mb-2">
        {title || "An error occurred"}
      </Text>
      <Text className="text-text-secondary text-sm text-center">
        {message || "Something went wrong. Please try again later"}
      </Text>
    </Card>
  );
}
