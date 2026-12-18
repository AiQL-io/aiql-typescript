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

export class ServiceAccountsResource {
  constructor(private readonly http: HttpClient) {}

  list(options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/service_accounts`,
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/service_accounts`,
      body,
      ...options,
    });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/service_accounts/${encodeURIComponent(id)}`,
      ...options,
    });
  }

}
