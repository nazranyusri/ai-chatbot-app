import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  isFullWidth?: boolean;
  buttonClassName?: string;
  icon?: IoniconName;
  iconSize?: number;
  onPress: () => void;
  disabled?: boolean;
  isLoading?: boolean; // to be implemented
}

export default function Button({
  variant,
  isFullWidth = false,
  buttonClassName,
  icon,
  iconSize = 20,
  onPress,
  disabled,
}: ButtonProps) {
  const getButtonStyles = () => {
    const roundedStyles =
      variant === "primary" || variant === "secondary"
        ? "rounded-full"
        : "rounded-lg";

    let baseStyles = `${isFullWidth ? "w-full" : "self-start"} ${roundedStyles} aspect-square p-2 flex-row items-center justify-center`;

    switch (variant) {
      case "secondary":
        baseStyles += " bg-accent-secondary pressed:bg-core-stroke";
        break;
      case "ghost":
        baseStyles += " bg-transparent pressed:bg-core-stroke";
        break;
      default:
        baseStyles += " bg-accent-primary pressed:bg-accent-primary-hover";
    }

    return baseStyles;
  };

  return (
    <Pressable
      className={`${getButtonStyles()} ${buttonClassName || ""} disabled:opacity-50`}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
    >
      <Ionicons name={icon} size={iconSize} color="#FFFFFF" />
    </Pressable>
  );
}
