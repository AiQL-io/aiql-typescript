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

export class KnowledgeResource {
  constructor(private readonly http: HttpClient) {}

  ask(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/knowledge/ask`,
      body,
      ...options,
    });
  }

  search(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/knowledge/search`,
      body,
      ...options,
    });
  }

  query(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/knowledge/query`,
      body,
      ...options,
    });
  }

  schema(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/knowledge/schema`,
      query: asQuery(query),
      ...options,
    });
  }

  drift(options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/knowledge/drift`,
      ...options,
    });
  }

}
