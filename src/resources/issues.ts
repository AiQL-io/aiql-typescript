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

export class IssuesResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/issues`,
      query: asQuery(query),
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/issues`,
      body,
      ...options,
    });
  }

  get(number: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/issues/${encodeURIComponent(number)}`,
      ...options,
    });
  }

  update(number: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "PATCH",
      path: `/issues/${encodeURIComponent(number)}`,
      body,
      ...options,
    });
  }

  listComments(number: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/issues/${encodeURIComponent(number)}/comments`,
      ...options,
    });
  }

  createComment(number: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/issues/${encodeURIComponent(number)}/comments`,
      body,
      ...options,
    });
  }

}
