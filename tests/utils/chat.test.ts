import { MessageRole } from "../../src/constants/message";
import type { Chat } from "../../src/schemas/messages";
import {
  createRetryRequest,
  editMessageInConversation,
  getConversationOrThrow,
} from "../../src/utils/chat";

describe("getConversationOrThrow", () => {
  const conversation: Chat = {
    id: "chat-1",
    title: "Test conversation",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    messages: [],
  };

  it("returns the conversation with the requested ID", () => {
    expect(getConversationOrThrow([conversation], "chat-1")).toBe(conversation);
  });

  it("throws when the conversation does not exist", () => {
    expect(() => getConversationOrThrow([], "chat-2")).toThrow(
      'Conversation "chat-2" was not found.',
    );
  });
});

describe("editMessageInConversation", () => {
  it("updates the selected message and removes later messages", () => {
    const conversation: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: [
        {
          id: "user-1",
          conversationId: "chat-1",
          role: MessageRole.USER,
          content: "First question",
          status: "completed",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
        {
          id: "user-2",
          conversationId: "chat-1",
          role: MessageRole.USER,
          content: "Second question",
          status: "completed",
          createdAt: "2026-01-01T00:00:01.000Z",
        },
        {
          id: "assistant-2",
          conversationId: "chat-1",
          role: MessageRole.ASSISTANT,
          content: "Second reply",
          status: "completed",
          createdAt: "2026-01-01T00:00:02.000Z",
        },
      ],
    };

    const updatedConversation = editMessageInConversation(
      conversation,
      "user-2",
      "Edited question",
    );

    expect(
      updatedConversation.messages.map((message) => message.content),
    ).toEqual(["First question", "Edited question"]);
    expect(conversation.messages).toHaveLength(3);
  });

  it("throws when the message does not exist", () => {
    const conversation: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: [],
    };

    expect(() =>
      editMessageInConversation(conversation, "missing", "Edited"),
    ).toThrow('Message "missing" was not found.');
  });
});

describe("createRetryRequest", () => {
  it("reuses the existing user message and excludes failed attempt chunks", () => {
    const conversation: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: [
        {
          id: "user-1",
          conversationId: "chat-1",
          role: MessageRole.USER,
          content: "Question",
          status: "completed",
          createdAt: "2026-01-01T00:00:00.000Z",
        },
        {
          id: "failed-1",
          conversationId: "chat-1",
          role: MessageRole.ASSISTANT,
          content: "First partial",
          status: "failed",
          createdAt: "2026-01-01T00:00:01.000Z",
        },
        {
          id: "failed-2",
          conversationId: "chat-1",
          role: MessageRole.ASSISTANT,
          content: "Second partial",
          status: "failed",
          createdAt: "2026-01-01T00:00:02.000Z",
        },
      ],
    };

    expect(createRetryRequest(conversation, "failed-2")).toEqual({
      conversationID: "chat-1",
      messages: [{ role: MessageRole.USER, content: "Question" }],
    });
  });

  it("rejects retrying a message that is not a failed assistant response", () => {
    const conversation: Chat = {
      id: "chat-1",
      title: "Question",
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
      messages: [],
    };

    expect(() => createRetryRequest(conversation, "missing")).toThrow(
      'Failed assistant message "missing" was not found.',
    );
  });
});
