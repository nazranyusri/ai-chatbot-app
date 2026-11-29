import { endpoints } from "../constants/endpoint";
import { AIRequest, AIResponse } from "../schemas/messages";
import { httpStream } from "../services/http";

export async function* sendChatMessage(
  request: AIRequest,
  signal: AbortSignal,
): AsyncGenerator<AIResponse> {
  const response = await httpStream(endpoints.chat, {
    method: "POST",
    body: request,
    signal,
  });

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();

  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const events = buffer.split("\n\n");
      buffer = events.pop() ?? "";

      for (const event of events) {
        const data = event
          .split("\n")
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trim())
          .join("\n");

        if (!data) continue;

        const parsed = JSON.parse(data) as AIResponse;

        yield parsed;

        if (parsed.type === "done" || parsed.type === "error") {
          return;
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}
