export interface HttpRequest {
  method?: string;
  headers: Record<string, string>;
  body?: string;
  timeoutMs: number;
}

export interface HttpResponse {
  status: number;
  body: string;
}

export type HttpTransport = (url: string, request: HttpRequest) => Promise<HttpResponse>;

const fetchTransport: HttpTransport = async (url, request) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), request.timeoutMs);
  try {
    const res = await fetch(url, {
      method: request.method ?? 'POST',
      headers: request.headers,
      body: request.body,
      signal: controller.signal,
    });
    return { status: res.status, body: await res.text() };
  } finally {
    clearTimeout(timer);
  }
};

let transport: HttpTransport = fetchTransport;

/**
 * Replaces `fetch` for JSON requests, for example with a native HTTP client where a browser would
 * block a provider because of CORS. Audio uploads (multipart and Deepgram) always use `fetch`.
 * Call it without an argument to go back to `fetch`.
 */
export function setHttpTransport(next: HttpTransport = fetchTransport): void {
  transport = next;
}

export function performHttpJson(url: string, request: HttpRequest): Promise<HttpResponse> {
  return transport(url, request);
}
