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

export class AccountResource {
  constructor(private readonly http: HttpClient) {}

  me(options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/me`,
      ...options,
    });
  }

}
