import { fireEvent, render } from "@testing-library/react-native";
import React from "react";
import type { ReactNode } from "react";
import { View } from "react-native";
import Button from "../../src/components/Button";
import useConfirmationModal from "../../src/hooks/useConfirmationModal";
import { ConfirmationModalProvider } from "../../src/providers/ConfirmationModalProvider";

jest.mock("../../src/components/BottomModal", () => {
  const React = require("react");
  const mockBottomSheet = {
    present: jest.fn(),
    dismiss: jest.fn(),
  };

  return {
    __esModule: true,
    mockBottomSheet,
    default: function MockBottomModal({
      bottomSheetRef,
      children,
    }: {
      bottomSheetRef: {
        current: typeof mockBottomSheet | null;
      };
      children: ReactNode;
    }) {
      React.useEffect(() => {
        bottomSheetRef.current = mockBottomSheet;
        return () => {
          bottomSheetRef.current = null;
        };
      }, [bottomSheetRef]);

      return children;
    },
  };
});

const mockBottomSheet = jest.requireMock("../../src/components/BottomModal")
  .mockBottomSheet as {
  present: jest.Mock;
  dismiss: jest.Mock;
};

function ConfirmationModalHarness({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: () => void;
}) {
  const { showModal, closeModal } = useConfirmationModal();

  return React.createElement(
    View,
    null,
    React.createElement(Button, {
      title: "Open modal",
      onPress: () =>
        showModal({
          title: "Delete conversation?",
          description: "This action cannot be undone.",
          onCancel,
          onSubmit,
        }),
      accessibilityLabel: "Open confirmation modal",
      accessibilityHint:
        "Displays a confirmation dialog before deleting a conversation",
    }),
    React.createElement(Button, {
      title: "Close modal",
      onPress: closeModal,
      accessibilityLabel: "Close confirmation modal",
      accessibilityHint: "Closes the confirmation dialog",
    }),
  );
}

describe("useConfirmationModal", () => {
  beforeEach(() => {
    mockBottomSheet.present.mockClear();
    mockBottomSheet.dismiss.mockClear();
  });

  it("opens the confirmation modal and calls onCancel", async () => {
    const onCancel = jest.fn();
    const onSubmit = jest.fn();
    const { getByText } = await render(
      React.createElement(
        ConfirmationModalProvider,
        null,
        React.createElement(ConfirmationModalHarness, { onCancel, onSubmit }),
      ),
    );

    await fireEvent.press(getByText("Open modal"));

    expect(getByText("Delete conversation?")).toBeTruthy();
    expect(getByText("This action cannot be undone.")).toBeTruthy();
    expect(mockBottomSheet.present).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText("Cancel"));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(mockBottomSheet.dismiss).toHaveBeenCalledTimes(1);
  });

  it("calls onSubmit and closes through closeModal", async () => {
    const onCancel = jest.fn();
    const onSubmit = jest.fn();
    const { getByText } = await render(
      React.createElement(
        ConfirmationModalProvider,
        null,
        React.createElement(ConfirmationModalHarness, { onCancel, onSubmit }),
      ),
    );

    await fireEvent.press(getByText("Open modal"));
    await fireEvent.press(getByText("Confirm"));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
    expect(mockBottomSheet.dismiss).toHaveBeenCalledTimes(1);

    await fireEvent.press(getByText("Close modal"));
    expect(mockBottomSheet.dismiss).toHaveBeenCalledTimes(2);
  });
});
