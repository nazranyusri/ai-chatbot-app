import AsyncStorage from "@react-native-async-storage/async-storage";
import { MessageRole } from "../../src/constants/message";
import { useChatStore } from "../../src/stores/chat";

const STORAGE_KEY = "chat-conversations";

describe("chat store", () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    await useChatStore.persist.clearStorage();
    useChatStore.setState({
      conversations: [],
      hasHydrated: true,
      hydrationError: null,
    });
  });

  it("keeps conversations separate and messages chronological", () => {
    const firstConversationId = useChatStore.getState().createConversation();
    const secondConversationId = useChatStore.getState().createConversation();

    useChatStore
      .getState()
      .addMessage(firstConversationId, MessageRole.USER, "First question");
    useChatStore
      .getState()
      .addMessage(firstConversationId, MessageRole.ASSISTANT, "First reply");
    useChatStore
      .getState()
      .addMessage(firstConversationId, MessageRole.USER, "Follow-up");
    useChatStore
      .getState()
      .addMessage(secondConversationId, MessageRole.USER, "Separate question");

    const conversations = useChatStore.getState().conversations;
    const firstConversation = conversations.find(
      (conversation) => conversation.id === firstConversationId,
    );
    const secondConversation = conversations.find(
      (conversation) => conversation.id === secondConversationId,
    );

    expect(firstConversation?.title).toBe("First question");
    expect(firstConversation?.messages.map((message) => message.role)).toEqual([
      MessageRole.USER,
      MessageRole.ASSISTANT,
      MessageRole.USER,
    ]);
    expect(
      firstConversation?.messages.every(
        (message) => message.conversationId === firstConversationId,
      ),
    ).toBe(true);
    expect(
      secondConversation?.messages.map((message) => message.content),
    ).toEqual(["Separate question"]);
  });

  it("persists conversations and restores them through hydration", async () => {
    const conversationId = useChatStore.getState().createConversation();
    useChatStore
      .getState()
      .addMessage(conversationId, MessageRole.USER, "Saved question");

    await new Promise((resolve) => setTimeout(resolve, 0));
    const persistedValue = await AsyncStorage.getItem(STORAGE_KEY);
    expect(persistedValue).not.toBeNull();
    if (!persistedValue) {
      throw new Error("Chat state was not persisted.");
    }

    useChatStore.setState({ conversations: [] });
    await AsyncStorage.setItem(STORAGE_KEY, persistedValue);
    await useChatStore.persist.rehydrate();

    const restoredConversation = useChatStore
      .getState()
      .conversations.find((conversation) => conversation.id === conversationId);
    expect(restoredConversation?.messages[0]?.content).toBe("Saved question");
  });

  it("persists and restores the real AI preference", async () => {
    useChatStore.getState().setUseRealAI(true);

    await new Promise((resolve) => setTimeout(resolve, 0));
    const persistedValue = await AsyncStorage.getItem(STORAGE_KEY);
    expect(persistedValue).not.toBeNull();
    if (!persistedValue) {
      throw new Error("Chat state was not persisted.");
    }

    useChatStore.getState().setUseRealAI(false);
    await AsyncStorage.setItem(STORAGE_KEY, persistedValue);
    await useChatStore.persist.rehydrate();

    expect(useChatStore.getState().useRealAI).toBe(true);
  });

  it("deletes only the selected conversation", () => {
    const firstConversationId = useChatStore.getState().createConversation();
    const secondConversationId = useChatStore.getState().createConversation();

    useChatStore.getState().deleteConversation(firstConversationId);

    expect(
      useChatStore
        .getState()
        .conversations.map((conversation) => conversation.id),
    ).toEqual([secondConversationId]);
  });

  it("preserves a stopped assistant response status", () => {
    const conversationId = useChatStore.getState().createConversation();

    useChatStore
      .getState()
      .addMessage(
        conversationId,
        MessageRole.ASSISTANT,
        "Partial response",
        "stopped",
      );

    const conversation = useChatStore
      .getState()
      .conversations.find((item) => item.id === conversationId);

    expect(conversation?.messages[0]).toMatchObject({
      content: "Partial response",
      status: "stopped",
    });
  });

  it("stores an empty failed assistant message so it can be retried", () => {
    const conversationId = useChatStore.getState().createConversation();

    useChatStore
      .getState()
      .addMessage(conversationId, MessageRole.ASSISTANT, "", "failed");

    const conversation = useChatStore
      .getState()
      .conversations.find((item) => item.id === conversationId);

    expect(conversation?.messages[0]).toMatchObject({
      content: "",
      status: "failed",
    });
  });
});
