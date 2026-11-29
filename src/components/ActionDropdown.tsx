import { useRef, useState } from "react";
import {
  Modal,
  Pressable,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import type { ComponentRef, ReactNode } from "react";
import IconButton from "./IconButton";
import {
  IconButtonProvider,
  IconButtonVariant,
  IoniconName,
  MaterialCommunityIconName,
} from "../schemas/component";

export interface DropdownOption {
  label: string;
  onPress: () => void;
  destructive?: boolean;
  icon?: ReactNode;
}

interface ActionDropdownProps {
  options: DropdownOption[];
  menuWidth?: number;
  iconVariant: IconButtonVariant;
  icon: IoniconName | MaterialCommunityIconName;
  iconProvider: IconButtonProvider;
  accessibilityLabel: string;
  accessibilityHint?: string;
}

interface AnchorRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export default function ActionDropdown({
  options,
  menuWidth = 168,
  iconVariant,
  icon,
  iconProvider,
  accessibilityLabel,
  accessibilityHint,
}: ActionDropdownProps) {
  const triggerRef = useRef<ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = useState<AnchorRect | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();

  const handleOpen = () => {
    triggerRef.current?.measureInWindow((x, y, width, height) => {
      setAnchor({ x, y, width, height });
      setIsOpen(true);
    });
  };

  const handleClose = () => setIsOpen(false);

  const actualMenuWidth = Math.min(menuWidth, windowWidth - 24);
  const menuHeight = options.length * 44 + 8;
  const left = anchor
    ? Math.max(
        12,
        Math.min(
          anchor.x + anchor.width - actualMenuWidth,
          windowWidth - actualMenuWidth - 12,
        ),
      )
    : 12;
  const belowTop = anchor ? anchor.y + anchor.height + 4 : 12;
  const aboveTop = anchor ? anchor.y - menuHeight - 4 : 12;
  const top =
    belowTop + menuHeight <= windowHeight - 12
      ? belowTop
      : Math.max(12, aboveTop);

  return (
    <>
      <View ref={triggerRef} collapsable={false}>
        <IconButton
          variant={iconVariant}
          icon={icon}
          iconProvider={iconProvider}
          onPress={handleOpen}
          accessibilityLabel={accessibilityLabel}
          accessibilityHint={accessibilityHint}
        />
      </View>
      <Modal
        visible={isOpen}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <Pressable className="flex-1" onPress={handleClose}>
          {anchor && (
            <View
              style={{
                position: "absolute",
                top,
                left,
                width: actualMenuWidth,
                maxHeight: windowHeight - 24,
              }}
              className="rounded-xl border border-core-stroke bg-core-elevation py-1.5 shadow-lg"
            >
              {options.map((option, index) => (
                <TouchableOpacity
                  key={`${option.label}-${index}`}
                  onPress={() => {
                    handleClose();
                    option.onPress();
                  }}
                  className={`flex-row items-center gap-2.5 px-3.5 py-2.5 ${
                    index < options.length - 1
                      ? "border-b border-core-stroke/40"
                      : ""
                  }`}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                >
                  {option.icon}
                  <Text
                    className={`text-sm font-medium ${
                      option.destructive ? "text-red-400" : "text-text-primary"
                    }`}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </Pressable>
      </Modal>
    </>
  );
}
