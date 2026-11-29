import { MessageRole } from "../constants/message";

export type MessageStatus =
  "pending" | "streaming" | "completed" | "stopped" | "failed";

export interface Message {
  id: string;
  conversationId: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  createdAt: string;
}

export interface Chat {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  messages: Message[];
}

export interface AIRequest {
  conversationID: string;
  messages: { role: MessageRole; content: string }[];
}

export type AIResponse =
  | {
      type: "token";
      content: string;
    }
  | {
      type: "done";
    }
  | {
      type: "error";
      message: string;
    };
