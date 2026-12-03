import { useRef } from "react";

import { useMutationTemplate } from "./useMutationTemplate";
import { sendChatMessage } from "../apis/aiAgent";
import { AIRequest } from "../schemas/messages";

interface useChatOptions {
  onToken?: (token: string) => void;
  onComplete?: () => void;
  onStopped?: () => void;
  onError?: (error: Error) => void;
}

export function useChat(options: useChatOptions = {}) {
  const abortControllerRef = useRef<AbortController | null>(null);
  const isSettledRef = useRef(true);

  const notifyStopped = () => {
    if (isSettledRef.current) return;

    isSettledRef.current = true;
    options.onStopped?.();
  };

  const mutation = useMutationTemplate<void, Error, AIRequest>({
    mutationFn: async (request) => {
      const controller = abortControllerRef.current;
      if (!controller) {
        throw new Error(
          "Cannot send a chat message without an active request.",
        );
      }

      try {
        let receivedDoneEvent = false;

        for await (const event of sendChatMessage(request, controller.signal)) {
          if (controller.signal.aborted) {
            notifyStopped();
            return;
          }

          switch (event.type) {
            case "token":
              options.onToken?.(event.content);
              break;

            case "done":
              isSettledRef.current = true;
              receivedDoneEvent = true;
              options.onComplete?.();
              return;

            case "error":
              throw new Error(event.message);
          }
        }

        if (!receivedDoneEvent && !controller.signal.aborted) {
          throw new Error("The response stream ended unexpectedly.");
        }
      } catch (error) {
        if (
          controller.signal.aborted ||
          (error instanceof Error && error.name === "AbortError")
        ) {
          notifyStopped();
          return;
        }

        const streamError =
          error instanceof Error ? error : new Error(String(error));
        isSettledRef.current = true;
        options.onError?.(streamError);
        throw streamError;
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    },
  });

  const getAIResponse = (request: AIRequest) => {
    if (abortControllerRef.current) return;

    isSettledRef.current = false;
    abortControllerRef.current = new AbortController();
    mutation.mutate(request);
  };

  const stopPrompt = () => {
    const controller = abortControllerRef.current;
    if (!controller || isSettledRef.current) return;

    controller.abort();
    notifyStopped();
  };

  return {
    getAIResponse,
    stopPrompt,
    isPending: mutation.isPending,
    isError: mutation.isError,
    error: mutation.error,
    reset: mutation.reset,
  };
}
