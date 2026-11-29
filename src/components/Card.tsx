import { View, Pressable } from "react-native";

interface CardProps {
  className?: string;
  children: React.ReactNode;
  onPress?: () => void;
  accessibilityRole?: "button";
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export default function Card({
  className,
  children,
  onPress,
  accessibilityRole,
  accessibilityLabel,
  accessibilityHint,
}: CardProps) {
  const Container = onPress ? Pressable : View;
  const containerProps = onPress
    ? { onPress, accessibilityRole, accessibilityLabel, accessibilityHint }
    : {};

  return (
    <Container
      className={`rounded-2xl bg-accent-primary p-4 shadow-lg shadow-black/30 elevation-4 ${className}`}
      {...containerProps}
    >
      {children}
    </Container>
  );
}
