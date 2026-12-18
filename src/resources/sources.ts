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

export class SourcesResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/sources`,
      query: asQuery(query),
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sources`,
      body,
      ...options,
    });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/sources/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "PATCH",
      path: `/sources/${encodeURIComponent(id)}`,
      body,
      ...options,
    });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/sources/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  read(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sources/${encodeURIComponent(id)}/read`,
      body,
      ...options,
    });
  }

  uploadUrl(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/sources/${encodeURIComponent(id)}/upload_url`,
      ...options,
    });
  }

  getRead(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/reads/${encodeURIComponent(id)}`,
      ...options,
    });
  }

}
