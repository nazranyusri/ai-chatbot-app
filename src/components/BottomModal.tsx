import React, { useCallback } from "react";
import {
  BottomSheetModal,
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";

interface BottomSheetModalProps {
  bottomSheetRef: React.RefObject<BottomSheetModal | null>;
  onDismiss?: () => void;
  // snapPoints?: (string | number)[];
  children: React.ReactNode;
}

// const DEFAULT_SNAP_POINTS = ["45%", "80%"];

export default function BottomModal({
  bottomSheetRef,
  onDismiss,
  // snapPoints = DEFAULT_SNAP_POINTS,
  children,
}: BottomSheetModalProps) {
  // const memoizedSnapPoints = useMemo(() => snapPoints, [snapPoints]);
  const insets = useSafeAreaInsets();

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={bottomSheetRef}
      index={0}
      // snapPoints={memoizedSnapPoints}
      enableDynamicSizing={true}
      topInset={insets.top}
      bottomInset={insets.bottom}
      backdropComponent={renderBackdrop}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      backgroundStyle={{ backgroundColor: "#121722" }}
      handleIndicatorStyle={{ backgroundColor: "#848E9C" }}
      onDismiss={onDismiss}
    >
      <BottomSheetView
        style={{ gap: 16, paddingHorizontal: 16, paddingVertical: 8 }}
      >
        {children}
      </BottomSheetView>
    </BottomSheetModal>
  );
}
