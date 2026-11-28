import { MessageRole } from "../constants/message";

export type MessageStructure = {
  role: MessageRole;
  content: string;
}[];
