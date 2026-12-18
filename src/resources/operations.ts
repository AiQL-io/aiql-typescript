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

export class OperationsResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/operations`,
      query: asQuery(query),
      ...options,
    });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/operations/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  cancel(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/operations/${encodeURIComponent(id)}/cancel`,
      ...options,
    });
  }

  events(id: string, query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/operations/${encodeURIComponent(id)}/events`,
      query: asQuery(query),
      ...options,
    });
  }

}
