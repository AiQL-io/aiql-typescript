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

export class ReleasesResource {
  constructor(private readonly http: HttpClient) {}

  list(options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/releases`,
      ...options,
    });
  }

  get(version: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/releases/${encodeURIComponent(version)}`,
      ...options,
    });
  }

  use(version: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/releases/${encodeURIComponent(version)}/use`,
      ...options,
    });
  }

}
