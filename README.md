# AI Chatbot App

An Expo/React Native chat client with locally persisted conversations, an offline
mock mode, and an optional streaming real-AI mode.

For backend repository please refer: [README.md](https://github.com/nazranyusri/ai-chatbot-engine)

## Requirements and versions

- Node.js compatible with the installed Expo toolchain
- npm (the repository includes `package-lock.json`)
- Expo SDK 58.1.0
- React Native 0.88.1
- React 19.3.0

## Configuration

Create a local `.env` file (it is ignored by git):

```dotenv
EXPO_PUBLIC_API_URL=https://api.example.com // public base URL of the proxy
```

When using mock mode, the API URL is not used by chat requests.

## Install and run

```bash
npm install
npm start
```

Then press `a` for Android, `i` for iOS, or `w` for web in the Expo CLI. The
corresponding package scripts are also available:

```bash
npm run android
npm run ios
npm run web
```

## Mock mode and real mode

The home screen's **Real AI** switch controls the mode and is persisted with
the conversations:

- **Mock mode (default):** no network request is made. A locally selected
  sample response is revealed in small chunks to exercise the streaming UI.
- **Real mode:** the complete conversation is sent to the configured proxy.
  The proxy return an SSE stream.

## Required proxy contract

The client sends:

```http
POST /api/v1/chat
Accept: text/event-stream
Content-Type: application/json
```

Request body:

```json
{
  "conversationID": "conversation-id",
  "messages": [
    { "role": "user", "content": "Hello" },
    { "role": "assistant", "content": "Hi!" },
    { "role": "user", "content": "How are you?" }
  ]
}
```

`role` is `user` or `assistant`. The client sends the full conversation on
each request, so the proxy can pass it to the provider.

The successful response must be an SSE response with
`Content-Type: text/event-stream`. Each event is separated by a blank line and
contains JSON after `data:`:

```text
data: {"type":"token","content":"Hello"}

data: {"type":"token","content":" there"}

data: {"type":"done"}

```

The client also accepts a terminal error event:

```text
data: {"type":"error","message":"The provider request failed."}

```

This repository contains the mobile client only; it does **not** contain a
proxy or provider integration.

## Project layout

- `src/app/` - Expo Router screens and components
- `src/apis/aiAgent.ts` - SSE request and event parsing
- `src/hooks/useChat.tsx` - streaming lifecycle and cancellation
- `src/services/http.ts` - base URL, headers, and HTTP errors
- `src/stores/chat.ts` - persisted conversations and mode selection
- `tests/` - Jest and React Native Testing Library tests
