import { renderWithProviders } from "../test-utils";
import HomeScreen from "../../src/app";

describe("Home route", () => {
  it("renders the chat prompt and history link", async () => {
    const { findByText } = await renderWithProviders(<HomeScreen />);

    expect(await findByText("What’s on the agenda today?")).toBeTruthy();
    expect(await findByText("History")).toBeTruthy();
  });
});
