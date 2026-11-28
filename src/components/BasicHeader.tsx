import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

interface BasicHeaderProps {
  title?: string;
  requireBackButton?: boolean;
  onBackPress?: () => void;
  defaultBackRoute: string;
  rightElement?: React.ReactNode;
}

export default function BasicHeader({
  title,
  requireBackButton = true,
  onBackPress,
  defaultBackRoute,
  rightElement,
}: BasicHeaderProps) {
  const router = useRouter();

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    } else if (defaultBackRoute) {
      router.replace(defaultBackRoute as any);
    }
  };

  return (
    <View className="flex-row items-center pb-3 mb-4">
      {requireBackButton && (
        <TouchableOpacity onPress={handleBack}>
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      )}

      {title ? (
        <Text
          className="flex-1 text-base font-bold text-text-primary"
          style={{ paddingLeft: requireBackButton ? 12 : 0 }}
          numberOfLines={1}
        >
          {title}
        </Text>
      ) : (
        <View className="flex-1" />
      )}

      {rightElement && <View className="justify-end">{rightElement}</View>}
    </View>
  );
}
