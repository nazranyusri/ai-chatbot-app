import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import ConfirmationModal, {
  type ConfirmationModalOptions,
} from "../components/ConfirmationModal";

interface ConfirmationModalContextValue {
  showModal: (options: ConfirmationModalOptions) => void;
  closeModal: () => void;
}

export const ConfirmationModalContext =
  createContext<ConfirmationModalContextValue | null>(null);

interface ConfirmationModalProviderProps {
  children: ReactNode;
}

export function ConfirmationModalProvider({
  children,
}: ConfirmationModalProviderProps) {
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const [modalOptions, setModalOptions] =
    useState<ConfirmationModalOptions | null>(null);

  useEffect(() => {
    if (modalOptions) {
      bottomSheetRef.current?.present();
    }
  }, [modalOptions]);

  const showModal = useCallback((options: ConfirmationModalOptions) => {
    setModalOptions(options);
  }, []);

  const closeModal = useCallback(() => {
    bottomSheetRef.current?.dismiss();
  }, []);

  const handleDismiss = useCallback(() => {
    setModalOptions(null);
  }, []);

  return (
    <ConfirmationModalContext.Provider value={{ showModal, closeModal }}>
      {children}
      {modalOptions && (
        <ConfirmationModal
          bottomSheetRef={bottomSheetRef}
          onDismiss={handleDismiss}
          {...modalOptions}
        />
      )}
    </ConfirmationModalContext.Provider>
  );
}
