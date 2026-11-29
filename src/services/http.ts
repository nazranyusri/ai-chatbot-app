import { RequestOptions } from "../schemas/api";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!API_BASE_URL) {
  throw new Error("EXPO_PUBLIC_API_URL is not configured");
}

async function parseError(response: Response): Promise<Error> {
  try {
    const body = await response.json();

    return new Error(
      body.message ??
        body.detail ??
        `Request failed with status ${response.status}`,
    );
  } catch {
    return new Error(`Request failed with status ${response.status}`);
  }
}

function createUrl(path: string, params?: Record<string, string>) {
  const url = new URL(`${API_BASE_URL}${path}`);

  Object.entries(params ?? {}).forEach(([key, value]) => {
    url.searchParams.set(key, value);
  });

  return url;
}

function createRequestHeaders(options: RequestOptions): Headers {
  const headers = new Headers(options.headers);
  headers.set("Accept", "text/event-stream");

  if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  return headers;
}

export async function httpStream(
  path: string,
  options: RequestOptions = {},
): Promise<Response> {
  const url = createUrl(path, options.params);
  const headers = createRequestHeaders(options);

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  if (!response.ok) {
    throw await parseError(response);
  }

  if (!response.body) {
    throw new Error("The server returned an empty response stream.");
  }

  return response;
}
