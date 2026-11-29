import { fireEvent, render } from "@testing-library/react-native";
import { MessageRole } from "../../src/constants/message";
import ChatWrapper from "../../src/components/customs/ChatWrapper";
import type { Chat } from "../../src/schemas/messages";

jest.mock("../../src/components/BottomModal", () => ({
  __esModule: true,
  default: () => null,
}));

describe("ChatWrapper", () => {
  it("shows retry only for the latest failed assistant message", async () => {
    const contexts: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: ["failed-1", "failed-2"].map((id, index) => ({
        id,
        conversationId: "chat-1",
        role: MessageRole.ASSISTANT,
        content: `Partial response ${index + 1}`,
        status: "failed",
        createdAt: `2026-01-01T00:00:0${index}.000Z`,
      })),
    };
    const onRetry = jest.fn();
    const { getAllByText, getByLabelText } = await render(
      <ChatWrapper
        contexts={contexts}
        streamingReply=""
        isSending={false}
        onResend={jest.fn()}
        onRetry={onRetry}
        onEditError={jest.fn()}
      />,
    );

    expect(getAllByText("Response failed. Please try again.")).toHaveLength(2);
    expect(getAllByText("Retry")).toHaveLength(1);

    const retryButton = getByLabelText("Retry message");
    expect(retryButton.props.accessibilityHint).toBe(
      "Attempts to resend the failed message",
    );
    await fireEvent.press(retryButton);

    expect(onRetry).toHaveBeenCalledWith("failed-2");
  });

  it("hides retry for an older failed message when a later message exists", async () => {
    const contexts: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: [
        {
          id: "failed-1",
          conversationId: "chat-1",
          role: MessageRole.ASSISTANT,
          content: "Partial response",
          status: "failed",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
        {
          id: "completed-1",
          conversationId: "chat-1",
          role: MessageRole.ASSISTANT,
          content: "Successful response",
          status: "completed",
          createdAt: "2026-01-01T00:00:01.000Z",
        },
      ],
    };
    const { getAllByText, queryByText } = await render(
      <ChatWrapper
        contexts={contexts}
        streamingReply=""
        isSending={false}
        onResend={jest.fn()}
        onRetry={jest.fn()}
        onEditError={jest.fn()}
      />,
    );

    expect(getAllByText("Response failed. Please try again.")).toHaveLength(1);
    expect(queryByText("Retry")).toBeNull();
  });

  it("shows a thinking placeholder before the first response token", async () => {
    const contexts: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: [],
    };
    const { getByText } = await render(
      <ChatWrapper
        contexts={contexts}
        isSending={true}
        streamingReply=""
        onResend={jest.fn()}
        onRetry={jest.fn()}
        onEditError={jest.fn()}
      />,
    );

    expect(getByText("Thinking…")).toBeTruthy();
  });
});
