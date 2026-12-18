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

export class AutomationRunsResource {
  constructor(private readonly http: HttpClient) {}

  list(id: string, query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/automations/${encodeURIComponent(id)}/runs`,
      query: asQuery(query),
      ...options,
    });
  }

  create(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/automations/${encodeURIComponent(id)}/runs`,
      body,
      ...options,
    });
  }

  get(id: string, run: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/automations/${encodeURIComponent(id)}/runs/${encodeURIComponent(run)}`,
      ...options,
    });
  }

  delete(id: string, run: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/automations/${encodeURIComponent(id)}/runs/${encodeURIComponent(run)}`,
      ...options,
    });
  }

  answer(id: string, run: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/automations/${encodeURIComponent(id)}/runs/${encodeURIComponent(run)}/answer`,
      body,
      ...options,
    });
  }
}

export class AutomationsResource {
  readonly runs: AutomationRunsResource;

  constructor(private readonly http: HttpClient) {
    this.runs = new AutomationRunsResource(http);
  }

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/automations`, query: asQuery(query), ...options });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/automations`, body, ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/automations/${encodeURIComponent(id)}`, ...options });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `/automations/${encodeURIComponent(id)}`, body, ...options });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "DELETE", path: `/automations/${encodeURIComponent(id)}`, ...options });
  }
}
