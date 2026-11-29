import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";

interface LayoutProps {
  children: React.ReactNode;
  className?: string;
}

export default function Layout({
  children,
  className,
}: LayoutProps): React.ReactNode {
  return (
    <View className="flex-1 relative">
      <LinearGradient
        colors={["#0B0E14", "#121722"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <View className={`flex-1 px-4 py-6 ${className || ""}`}>{children}</View>
    </View>
  );
}
