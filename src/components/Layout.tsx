import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
}

export default function Layout({
  children,
  className,
}: LayoutProps): React.ReactNode {
  return (
    <View className="relative flex-1 bg-core-bg">
      <SafeAreaView className="flex-1" edges={["top", "bottom", "right", "left"]}>
        <View className={`flex-1 px-4 pt-6 ${className || ""}`}>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}
