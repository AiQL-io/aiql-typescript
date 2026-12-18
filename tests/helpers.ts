import { AiQL } from "../src/index.js";
import type { FetchLike } from "../src/types.js";

export type MockCall = {
  url: string;
  init?: RequestInit;
};

export function createMockFetch(
  handler: (url: string, init?: RequestInit, callIndex?: number) => Response | Promise<Response>,
): { fetch: FetchLike; calls: MockCall[] } {
  const calls: MockCall[] = [];
  const fetchImpl: FetchLike = async (input, init) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    calls.push({ url, init });
    return handler(url, init, calls.length - 1);
  };
  return { fetch: fetchImpl, calls };
}

export function jsonResponse(
  status: number,
  body: unknown,
  headers: Record<string, string> = {},
): Response {
  return new Response(body === undefined ? null : JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "AiQL-Request-Id": "req_test",
      "AiQL-Version": "2026-12-13",
      "AiQL-Latest-Version": "2026-12-13",
      ...headers,
    },
  });
}

export function createClient(
  fetch: FetchLike,
  options: ConstructorParameters<typeof AiQL>[0] = {},
): AiQL {
  return new AiQL({
    apiKey: "aiql_sk_test",
    baseUrl: "https://aiql-gateway.vercel.app/v2",
    fetch,
    maxRetries: 3,
    ...options,
  });
}
