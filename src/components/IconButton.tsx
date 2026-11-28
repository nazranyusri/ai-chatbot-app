import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ComponentProps } from "react";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

interface ButtonProps {
  variant: "primary" | "secondary" | "ghost";
  buttonClassName?: string;
  icon: IoniconName;
  iconSize?: number;
  onPress: () => void;
  disabled?: boolean;
  isLoading?: boolean; // to be implemented
}

export default function IconButton({
  variant,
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

    let baseStyles = `${roundedStyles} aspect-square flex-row items-center justify-center`;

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
      accessibilityRole="button"
    >
      <Ionicons name={icon} size={iconSize} color={getIconColor()} />
    </Pressable>
  );
}
