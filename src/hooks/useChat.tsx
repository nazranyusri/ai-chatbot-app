import { useRef } from "react";

import { useMutationTemplate } from "./useMutationTemplate";
import { sendChatMessage } from "../apis/aiAgent";
import { AIRequest } from "../schemas/messages";

interface useChatOptions {
  onToken?: (token: string) => void;
  onComplete?: () => void;
  onStopped?: () => void;
}

export function useChat(options: useChatOptions = {}) {
  const abortControllerRef = useRef<AbortController | null>(null);

  const mutation = useMutationTemplate<void, Error, AIRequest>({
    mutationFn: async (request) => {
      const controller = new AbortController();
      abortControllerRef.current = controller;

      try {
        for await (const event of sendChatMessage(request, controller.signal)) {
          switch (event.type) {
            case "token":
              options.onToken?.(event.content);
              break;

            case "done":
              options.onComplete?.();
              break;

            case "error":
              throw new Error(event.message);
          }
        }
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          options.onStopped?.();
          return;
        }

        throw error;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
  });

  const sendMessage = (request: AIRequest) => {
    if (abortControllerRef.current) return;

    mutation.mutate(request);
  };

  const stop = () => {
    abortControllerRef.current?.abort();
  };

  return {
    sendMessage,
    stop,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
}
