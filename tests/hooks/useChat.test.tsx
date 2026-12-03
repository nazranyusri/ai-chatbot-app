import { act, renderHook, waitFor } from "@testing-library/react-native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { PropsWithChildren } from "react";
import { sendChatMessage } from "../../src/apis/aiAgent";
import type { AIRequest } from "../../src/schemas/messages";
import { useChat } from "../../src/hooks/useChat";

jest.mock("../../src/apis/aiAgent", () => ({
  sendChatMessage: jest.fn(),
}));

const mockedSendChatMessage = jest.mocked(sendChatMessage);

function createDeferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });

  return { promise, resolve };
}

describe("useChat", () => {
  it("keeps late tokens from being appended after stopping", async () => {
    const lateTokenGate = createDeferred<void>();
    const onToken = jest.fn();
    const onComplete = jest.fn();
    const onStopped = jest.fn();
    const request: AIRequest = { conversationID: "chat-1", messages: [] };
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });

    mockedSendChatMessage.mockImplementation(() =>
      (async function* () {
        yield { type: "token", content: "Partial response" };
        await lateTokenGate.promise;
        yield { type: "token", content: " late token" };
        yield { type: "done" };
      })(),
    );

    function Wrapper({ children }: PropsWithChildren) {
      return (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      );
    }

    const { result } = await renderHook(
      () => useChat({ onToken, onComplete, onStopped }),
      { wrapper: Wrapper },
    );

    await act(async () => {
      result.current.getAIResponse(request);
    });
    await waitFor(() => {
      expect(onToken).toHaveBeenCalledWith("Partial response");
    });

    await act(async () => {
      result.current.stopPrompt();
    });
    expect(onStopped).toHaveBeenCalledTimes(1);

    await act(async () => {
      lateTokenGate.resolve();
    });
    await waitFor(() => {
      expect(result.current.isPending).toBe(false);
    });

    expect(onToken).toHaveBeenCalledTimes(1);
    expect(onComplete).not.toHaveBeenCalled();
    expect(onStopped).toHaveBeenCalledTimes(1);
    queryClient.clear();
  });

  it("reports a partial failure and accepts a clean subsequent attempt", async () => {
    const streamError = new Error("Connection lost");
    const onToken = jest.fn();
    const onComplete = jest.fn();
    const onError = jest.fn();
    const request: AIRequest = { conversationID: "chat-1", messages: [] };
    const queryClient = new QueryClient({
      defaultOptions: { mutations: { retry: false } },
    });
    let attempt = 0;

    mockedSendChatMessage.mockImplementation(() => {
      attempt += 1;
      return (async function* () {
        if (attempt === 1) {
          yield { type: "token", content: "Partial response" };
          throw streamError;
        }

        yield { type: "token", content: "Fresh response" };
        yield { type: "done" };
      })();
    });

    function Wrapper({ children }: PropsWithChildren) {
      return (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      );
    }

    const { result } = await renderHook(
      () => useChat({ onToken, onComplete, onError }),
      { wrapper: Wrapper },
    );

    await act(async () => {
      result.current.getAIResponse(request);
    });
    await waitFor(() => {
      expect(onError).toHaveBeenCalledWith(streamError);
      expect(result.current.isPending).toBe(false);
    });

    await act(async () => {
      result.current.getAIResponse(request);
    });
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(result.current.isPending).toBe(false);
    });

    expect(onToken.mock.calls).toEqual([
      ["Partial response"],
      ["Fresh response"],
    ]);
    queryClient.clear();
  });
});
