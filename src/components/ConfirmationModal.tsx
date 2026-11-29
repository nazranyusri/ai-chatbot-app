import type { RefObject } from "react";
import { Text, View } from "react-native";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import BottomModal from "./BottomModal";
import Button from "./Button";
import { Ionicons } from "@expo/vector-icons";

export interface ConfirmationModalOptions {
  title: string;
  description: string;
  onCancelLabel?: string;
  onCancel?: () => void;
  onSubmitLabel?: string;
  onSubmit?: () => void;
}

interface ConfirmationModalProps extends ConfirmationModalOptions {
  bottomSheetRef: RefObject<BottomSheetModal | null>;
  onDismiss: () => void;
}

export default function ConfirmationModal({
  bottomSheetRef,
  onDismiss,
  title,
  description,
  onCancelLabel = "Cancel",
  onCancel,
  onSubmitLabel = "Confirm",
  onSubmit,
}: ConfirmationModalProps) {
  const handleCancel = () => {
    onCancel?.();
    bottomSheetRef.current?.dismiss();
  };

  const handleSubmit = () => {
    onSubmit?.();
    bottomSheetRef.current?.dismiss();
  };

  return (
    <BottomModal bottomSheetRef={bottomSheetRef} onDismiss={onDismiss}>
      <View className="p-4">
        <View className=" items-center mb-4">
          <Ionicons name="warning-outline" size={50} color="#F6465D" />
        </View>
        <Text className="text-text-primary font-semibold text-base text-center mb-2">
          {title}
        </Text>
        <Text className="text-text-secondary text-sm text-center">
          {description}
        </Text>
        <View className="mt-8 flex-row w-full items-center justify-center gap-3">
          <Button
            variant="ghost"
            title={onCancelLabel}
            onPress={handleCancel}
            accessibilityLabel={onCancelLabel}
            accessibilityHint="Cancels the action and closes the modal"
          />
          <Button
            title={onSubmitLabel}
            onPress={handleSubmit}
            accessibilityLabel={onSubmitLabel}
            accessibilityHint="Confirms the action and closes the modal"
          />
        </View>
      </View>
    </BottomModal>
  );
}
