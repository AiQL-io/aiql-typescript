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

export class WorkspacesResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/workspaces`,
      query: asQuery(query),
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/workspaces`,
      body,
      ...options,
    });
  }

  get(ws: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/workspaces/${encodeURIComponent(ws)}`,
      ...options,
    });
  }

  update(ws: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "PATCH",
      path: `/workspaces/${encodeURIComponent(ws)}`,
      body,
      ...options,
    });
  }

  delete(ws: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/workspaces/${encodeURIComponent(ws)}`,
      ...options,
    });
  }

}
