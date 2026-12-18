import type { HttpClient } from "../core/http.js";
import type { ListParams, QueryParams, RequestOptions } from "../types.js";

function asQuery(params?: Record<string, unknown> | null): QueryParams | undefined {
  if (!params) return undefined;
  const out: QueryParams = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    out[key] = value as QueryParams[string];
  }
  return out;
}

export class SessionsResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/sessions`,
      query: asQuery(query),
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sessions`,
      body,
      ...options,
    });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/sessions/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  cancel(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sessions/${encodeURIComponent(id)}/cancel`,
      body,
      ...options,
    });
  }

  events(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/sessions/${encodeURIComponent(id)}/events`,
      ...options,
    });
  }

  sendMessage(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sessions/${encodeURIComponent(id)}/messages`,
      body,
      ...options,
    });
  }

  respond(id: string, interactionId: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sessions/${encodeURIComponent(id)}/interactions/${encodeURIComponent(interactionId)}/respond`,
      body,
      ...options,
    });
  }

}
