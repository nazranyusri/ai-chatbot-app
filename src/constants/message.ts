export enum MessageRole {
  USER = "user",
  ASSISTANT = "assistant",
}

export const mockMessages = [
  { role: MessageRole.USER, content: "Hello, how are you?" },
  {
    role: MessageRole.ASSISTANT,
    content: "I'm good, thank you! How can I assist you today?",
  },
  { role: MessageRole.USER, content: "Can you tell me a joke?" },
  {
    role: MessageRole.ASSISTANT,
    content:
      "Why don't scientists trust atoms? Because they make up everything!",
  },
  {
    role: MessageRole.USER,
    content: "That's funny! Can you give me another one?",
  },
  {
    role: MessageRole.ASSISTANT,
    content:
      "Sure! Why did the scarecrow win an award? Because he was outstanding in his field!",
  },
  { role: MessageRole.USER, content: "Haha, that's a good one!" },
  {
    role: MessageRole.ASSISTANT,
    content:
      "I'm glad you liked it! If you want more jokes or have any other questions, feel free to ask!",
  },
  {
    role: MessageRole.USER,
    content: "Thanks for the jokes! I'll definitely be back for more.",
  },
  {
    role: MessageRole.ASSISTANT,
    content:
      "You're welcome! I'm here to help whenever you need it. Have a great day!",
  },
  { role: MessageRole.USER, content: "See you later!" },
  { role: MessageRole.ASSISTANT, content: "See you later! Take care!" },
  { role: MessageRole.USER, content: "Have a great day!" },
  { role: MessageRole.ASSISTANT, content: "You too! Have a wonderful day!" },
  {
    role: MessageRole.USER,
    content:
      "You're welcome! It was my pleasure to assist you. If you have any more questions in the future, don't hesitate to ask!",
  },
  {
    role: MessageRole.ASSISTANT,
    content:
      "You're welcome! It was my pleasure to assist you. If you have any more questions in the future, don't hesitate to ask!",
  },
];
