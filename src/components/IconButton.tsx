import { Pressable } from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  IconButtonName,
  IconButtonProvider,
  IconButtonVariant,
  IoniconName,
  MaterialCommunityIconName,
} from "../schemas/component";

interface ButtonProps {
  variant: IconButtonVariant;
  buttonClassName?: string;
  icon: IconButtonName;
  iconProvider?: IconButtonProvider;
  iconSize?: number;
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityHint?: string;
  disabled?: boolean;
  isLoading?: boolean; // to be implemented
}

export default function IconButton({
  variant,
  buttonClassName,
  icon,
  iconProvider = "Ionicons",
  iconSize = 20,
  onPress,
  accessibilityLabel,
  accessibilityHint,
  disabled,
}: ButtonProps) {
  const getButtonStyles = () => {
    let baseStyles =
      "rounded-full aspect-square flex-row items-center justify-center";

    switch (variant) {
      case "secondary":
        baseStyles += " bg-accent-secondary pressed:bg-core-stroke p-2";
        break;
      case "ghost":
        baseStyles += " bg-transparent pressed:bg-core-stroke";
        break;
      default:
        baseStyles += " bg-accent-primary pressed:bg-accent-primary-hover p-2";
    }

    return baseStyles;
  };

  const getIconColor = () => {
    switch (variant) {
      case "ghost":
        return "#848E9C";
      default:
        return "#FFFFFF";
    }
  };

  return (
    <Pressable
      className={`${getButtonStyles()} ${buttonClassName || ""} disabled:opacity-50`}
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
    >
      {iconProvider === "MaterialCommunityIcons" ? (
        <MaterialCommunityIcons
          name={icon as MaterialCommunityIconName}
          size={iconSize}
          color={getIconColor()}
        />
      ) : (
        <Ionicons
          name={icon as IoniconName}
          size={iconSize}
          color={getIconColor()}
        />
      )}
    </Pressable>
  );
}
