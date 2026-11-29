import { Switch as RNSwitch, View, Text } from "react-native";

interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export default function Switch({
  value,
  onValueChange,
  label,
  description,
  disabled = false,
}: SwitchProps) {
  return (
    <View className="flex-row justify-between items-center">
      {(label || description) && (
        <View className="flex-1 pr-4">
          {label && (
            <Text className="text-text-primary text-sm font-medium">
              {label}
            </Text>
          )}
          {description && (
            <Text className="text-text-secondary text-xs mt-0.5">
              {description}
            </Text>
          )}
        </View>
      )}
      <RNSwitch
        value={value}
        onValueChange={onValueChange}
        disabled={disabled}
        trackColor={{ false: "#2A3241", true: "#3182CE" }}
        thumbColor={value ? "#EAECEF" : "#848E9C"}
        ios_backgroundColor="#2A3241"
      />
    </View>
  );
}
