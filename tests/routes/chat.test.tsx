import { fireEvent, waitFor } from "@testing-library/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { sendChatMessage } from "../../src/apis/aiAgent";
import { mockResponse } from "../../src/constants/message";
import ChatScreen from "../../src/app/chat/[chatId]";
import { useChatStore } from "../../src/stores/chat";
import { renderWithProviders } from "../test-utils";

jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  router: { push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({ chatId: "chat-1" }),
}));

jest.mock("../../src/hooks/useConfirmationModal", () => ({
  __esModule: true,
  default: () => ({ showModal: jest.fn(), closeModal: jest.fn() }),
}));

jest.mock("../../src/components/BottomModal", () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock("../../src/apis/aiAgent", () => ({
  sendChatMessage: jest.fn(),
}));

const mockedSendChatMessage = jest.mocked(sendChatMessage);

describe("Chat route response modes", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await useChatStore.persist.clearStorage();
    useChatStore.setState({
      conversations: [
        {
          id: "chat-1",
          title: "New chat",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          messages: [],
        },
      ],
      useRealAI: false,
      hasHydrated: true,
      hydrationError: null,
    });
    mockedSendChatMessage.mockReset();
    jest.mocked(router.replace).mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("routes to history instead of rendering a deleted conversation", async () => {
    useChatStore.setState({ conversations: [] });
    const { queryByText, unmount } = await renderWithProviders(<ChatScreen />);

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith("/history");
    });

    expect(queryByText("Conversation not found")).toBeNull();
    unmount();
  });

  it("streams and saves a random mock response without calling the backend", async () => {
    jest.spyOn(Math, "random").mockReturnValue(0);
    const {
      findByText,
      getByLabelText,
      getByPlaceholderText,
      queryClient,
      unmount,
    } = await renderWithProviders(<ChatScreen />);

    await fireEvent.changeText(
      getByPlaceholderText("Ask me anything..."),
      "Hello",
    );
    await fireEvent.press(getByLabelText("Send message"));

    const firstChunk = await findByText(/Thanks for your/);
    expect(firstChunk.props.children).not.toBe(mockResponse[0]);
    expect(mockedSendChatMessage).not.toHaveBeenCalled();

    await findByText(mockResponse[0]);
    await waitFor(() => {
      const messages = useChatStore.getState().conversations[0]?.messages;
      expect(messages?.[messages.length - 1]?.content).toBe(mockResponse[0]);
    });
    unmount();
    queryClient.clear();
  });

  it("calls the backend when real AI is enabled", async () => {
    useChatStore.getState().setUseRealAI(true);
    mockedSendChatMessage.mockImplementation(() =>
      (async function* () {
        yield { type: "token", content: "Live response" };
        yield { type: "done" };
      })(),
    );
    const { getByLabelText, getByPlaceholderText, queryClient, unmount } =
      await renderWithProviders(<ChatScreen />);

    await fireEvent.changeText(
      getByPlaceholderText("Ask me anything..."),
      "Hello",
    );
    await fireEvent.press(getByLabelText("Send message"));

    await waitFor(() => {
      expect(mockedSendChatMessage).toHaveBeenCalledTimes(1);
    });
    unmount();
    queryClient.clear();
  });

  it("saves partial real-mode output as failed when streaming errors", async () => {
    useChatStore.getState().setUseRealAI(true);
    const streamError = new Error("Provider unavailable");
    mockedSendChatMessage.mockImplementation(() =>
      (async function* () {
        yield { type: "token", content: "Partial response" };
        throw streamError;
      })(),
    );
    const {
      findByText,
      getByLabelText,
      getByPlaceholderText,
      queryClient,
      unmount,
    } = await renderWithProviders(<ChatScreen />);

    await fireEvent.changeText(
      getByPlaceholderText("Ask me anything..."),
      "Hello",
    );
    await fireEvent.press(getByLabelText("Send message"));

    await findByText("Partial response");
    await waitFor(() => {
      const messages = useChatStore.getState().conversations[0]?.messages;
      expect(messages?.[messages.length - 1]).toEqual(
        expect.objectContaining({
          content: "Partial response",
          status: "failed",
        }),
      );
    });
    unmount();
    queryClient.clear();
  });

  it("saves the partial mock response as stopped", async () => {
    jest.spyOn(Math, "random").mockReturnValue(0);
    const {
      findByText,
      getByLabelText,
      getByPlaceholderText,
      queryClient,
      unmount,
    } = await renderWithProviders(<ChatScreen />);

    await fireEvent.changeText(
      getByPlaceholderText("Ask me anything..."),
      "Hello",
    );
    await fireEvent.press(getByLabelText("Send message"));
    await findByText(/Thanks for your/);
    await fireEvent.press(getByLabelText("Stop response generation"));

    await waitFor(() => {
      const messages = useChatStore.getState().conversations[0]?.messages;
      expect(messages?.[messages.length - 1]).toEqual(
        expect.objectContaining({ status: "stopped" }),
      );
    });
    unmount();
    queryClient.clear();
  });
});
