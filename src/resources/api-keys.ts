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

export class ApiKeysResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/api_keys`,
      query: asQuery(query),
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/api_keys`,
      body,
      ...options,
    });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/api_keys/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/api_keys/${encodeURIComponent(id)}`,
      ...options,
    });
  }

}
