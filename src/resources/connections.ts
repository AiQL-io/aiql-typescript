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

export class ConnectionsResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/connections`,
      query: asQuery(query),
      ...options,
    });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/connections/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/connections/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  pause(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/connections/${encodeURIComponent(id)}/pause`,
      ...options,
    });
  }

  resume(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/connections/${encodeURIComponent(id)}/resume`,
      ...options,
    });
  }

  sync(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/connections/${encodeURIComponent(id)}/sync`,
      ...options,
    });
  }

  test(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/connections/${encodeURIComponent(id)}/test`,
      ...options,
    });
  }

  shape(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/connections/${encodeURIComponent(id)}/shape`,
      ...options,
    });
  }

}
