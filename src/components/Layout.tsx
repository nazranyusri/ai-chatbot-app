import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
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
    <View className="flex-1 relative">
      <LinearGradient
        colors={["#0B0E14", "#121722"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        pointerEvents="none"
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView
        className="flex-1"
        edges={["top", "right", "bottom", "left"]}
      >
        <View className={`flex-1 px-4 py-6 ${className || ""}`}>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}
