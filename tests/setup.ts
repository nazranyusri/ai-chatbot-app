jest.mock("../global.css", () => ({}));
jest.mock("@react-native-async-storage/async-storage", () =>
  require("@react-native-async-storage/async-storage/jest/async-storage-mock"),
);
jest.mock("@gorhom/bottom-sheet", () => {
  const mockReact = jest.requireActual("react") as typeof import("react");
  const mockReactNative = jest.requireActual("react-native");

  return {
    BottomSheetModal: ({ children }: { children?: import("react").ReactNode }) =>
      mockReact.createElement(mockReactNative.View, null, children),
    BottomSheetTextInput: mockReactNative.TextInput,
  };
});
