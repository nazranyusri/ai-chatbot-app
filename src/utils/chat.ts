import {
  MAX_TITLE_LENGTH,
  MessageRole,
  NEW_CHAT_TITLE,
} from "../constants/message";
import type {
  AIRequest,
  Chat,
  Message,
  MessageStatus,
} from "../schemas/messages";

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function createTitle(content: string) {
  const title = content.replace(/\s+/g, " ").trim();
  return title.length > MAX_TITLE_LENGTH
    ? `${title.slice(0, MAX_TITLE_LENGTH - 1).trimEnd()}…`
    : title;
}

export function getConversationOrThrow(
  conversations: Chat[],
  conversationId: string,
): Chat {
  const conversation = conversations.find((item) => item.id === conversationId);
  if (!conversation) {
    throw new Error(`Conversation "${conversationId}" was not found.`);
  }

  return conversation;
}

function getMessageIndexOrThrow(conversation: Chat, messageId: string): number {
  const messageIndex = conversation.messages.findIndex(
    (message) => message.id === messageId,
  );
  if (messageIndex === -1) {
    throw new Error(`Message "${messageId}" was not found.`);
  }

  return messageIndex;
}

export function getMessageOrThrow(
  conversation: Chat,
  messageId: string,
): number {
  const messageIndex = conversation.messages.findIndex(
    (message) => message.id === messageId,
  );
  const failedMessage = conversation.messages[messageIndex];

  if (
    !failedMessage ||
    failedMessage.role !== MessageRole.ASSISTANT ||
    failedMessage.status !== "failed"
  ) {
    throw new Error(`Failed assistant message "${messageId}" was not found.`);
  }

  return messageIndex;
}

export function createConversation(): Chat {
  const now = new Date().toISOString();
  const conversation: Chat = {
    id: createId(),
    title: NEW_CHAT_TITLE,
    createdAt: now,
    updatedAt: now,
    messages: [],
  };

  return conversation;
}

export function appendMessageToConversation(
  conversation: Chat,
  role: MessageRole,
  content: string,
  status: MessageStatus,
): Chat {
  const now = new Date().toISOString();
  const message: Message = {
    id: createId(),
    conversationId: conversation.id,
    role,
    content,
    status,
    createdAt: now,
  };
  const isFirstUserMessage =
    role === MessageRole.USER &&
    !conversation.messages.some(
      (existingMessage) => existingMessage.role === MessageRole.USER,
    );

  return {
    ...conversation,
    title: isFirstUserMessage ? createTitle(content) : conversation.title,
    updatedAt: now,
    messages: [...conversation.messages, message],
  };
}

export function editMessageInConversation(
  conversation: Chat,
  messageId: string,
  newContent: string,
): Chat {
  const messageIndex = getMessageIndexOrThrow(conversation, messageId);

  const updatedMessage: Message = {
    ...conversation.messages[messageIndex],
    content: newContent,
  };

  return {
    ...conversation,
    messages: [...conversation.messages.slice(0, messageIndex), updatedMessage],
  };
}

export function createRetryRequest(
  conversation: Chat,
  failedMessageId: string,
): AIRequest {
  const failedMessageIndex = getMessageOrThrow(conversation, failedMessageId);

  return {
    conversationID: conversation.id,
    messages: conversation.messages
      .slice(0, failedMessageIndex)
      .filter(
        (message) =>
          message.role !== MessageRole.ASSISTANT || message.status !== "failed",
      )
      .map(({ role, content }) => ({ role, content })),
  };
}
