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

export class DocumentsResource {
  constructor(private readonly http: HttpClient) {}

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/documents/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  elements(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/documents/${encodeURIComponent(id)}/elements`,
      ...options,
    });
  }

  pages(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/documents/${encodeURIComponent(id)}/pages`,
      ...options,
    });
  }

  passages(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/documents/passages`,
      body,
      ...options,
    });
  }

}
