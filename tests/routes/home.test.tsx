import { fireEvent } from "@testing-library/react-native";
import { Keyboard } from "react-native";
import { renderWithProviders } from "../test-utils";
import HomeScreen from "../../src/app";

jest.mock("../../src/hooks/useConfirmationModal", () => ({
  __esModule: true,
  default: () => ({ showModal: jest.fn(), closeModal: jest.fn() }),
}));

describe("Home route", () => {
  it("renders the chat prompt and history link", async () => {
    const { findByText } = await renderWithProviders(<HomeScreen />);

    expect(await findByText("What’s on the agenda today?")).toBeTruthy();
    expect(await findByText("History")).toBeTruthy();
  });

  it("dismisses the keyboard when the screen content is pressed", async () => {
    const dismissKeyboard = jest
      .spyOn(Keyboard, "dismiss")
      .mockImplementation(() => {});
    const { getByTestId } = await renderWithProviders(<HomeScreen />);

    fireEvent.press(getByTestId("keyboard-dismiss-area"));

    expect(dismissKeyboard).toHaveBeenCalledTimes(1);
    dismissKeyboard.mockRestore();
  });
});
