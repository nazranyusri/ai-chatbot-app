import { sendChatMessage } from "../../src/apis/aiAgent";
import { httpStream } from "../../src/services/http";
import type { AIRequest } from "../../src/schemas/messages";

jest.mock("../../src/services/http", () => ({
  httpStream: jest.fn(),
}));

const mockedHttpStream = jest.mocked(httpStream);

function encoded(value: string) {
  return new TextEncoder().encode(value);
}

describe("sendChatMessage", () => {
  beforeEach(() => {
    mockedHttpStream.mockReset();
  });

  it("parses SSE events split across response chunks", async () => {
    const reader = {
      read: jest
        .fn()
        .mockResolvedValueOnce({
          done: false,
          value: encoded('data: {"type":"token","content":"Hel'),
        })
        .mockResolvedValueOnce({
          done: false,
          value: encoded('lo"}\n\ndata: {"type":"done"}\n\n'),
        })
        .mockResolvedValueOnce({ done: true, value: undefined }),
      releaseLock: jest.fn(),
    };
    mockedHttpStream.mockResolvedValue({
      body: { getReader: () => reader },
    } as unknown as Response);

    const request: AIRequest = { conversationID: "chat-1", messages: [] };
    const events = [];
    for await (const event of sendChatMessage(
      request,
      new AbortController().signal,
    )) {
      events.push(event);
    }

    expect(events).toEqual([
      { type: "token", content: "Hello" },
      { type: "done" },
    ]);
    expect(reader.releaseLock).toHaveBeenCalledTimes(1);
  });

  it("returns a terminal SSE error without reading after it", async () => {
    const reader = {
      read: jest.fn().mockResolvedValue({
        done: false,
        value: encoded(
          'data: {"type":"error","message":"Provider unavailable"}\n\n',
        ),
      }),
      releaseLock: jest.fn(),
    };
    mockedHttpStream.mockResolvedValue({
      body: { getReader: () => reader },
    } as unknown as Response);

    const events = [];
    for await (const event of sendChatMessage(
      { conversationID: "chat-1", messages: [] },
      new AbortController().signal,
    )) {
      events.push(event);
    }

    expect(events).toEqual([
      { type: "error", message: "Provider unavailable" },
    ]);
    expect(reader.read).toHaveBeenCalledTimes(1);
    expect(reader.releaseLock).toHaveBeenCalledTimes(1);
  });

  it("releases the reader when an SSE event contains malformed JSON", async () => {
    const reader = {
      read: jest.fn().mockResolvedValue({
        done: false,
        value: encoded("data: not-json\n\n"),
      }),
      releaseLock: jest.fn(),
    };
    mockedHttpStream.mockResolvedValue({
      body: { getReader: () => reader },
    } as unknown as Response);

    const events = sendChatMessage(
      { conversationID: "chat-1", messages: [] },
      new AbortController().signal,
    );

    await expect(async () => {
      for await (const _event of events) {
        // The parser should throw before yielding an event.
      }
    }).rejects.toThrow(SyntaxError);
    expect(reader.releaseLock).toHaveBeenCalledTimes(1);
  });
});
