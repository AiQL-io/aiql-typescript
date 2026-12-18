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

export class WebhookDeliveriesResource {
  constructor(private readonly http: HttpClient) {}

  list(id: string, query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/webhook_endpoints/${encodeURIComponent(id)}/deliveries`,
      query: asQuery(query),
      ...options,
    });
  }

  get(id: string, delivery: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/webhook_endpoints/${encodeURIComponent(id)}/deliveries/${encodeURIComponent(delivery)}`,
      ...options,
    });
  }
}

export class WebhooksResource {
  readonly deliveries: WebhookDeliveriesResource;

  constructor(private readonly http: HttpClient) {
    this.deliveries = new WebhookDeliveriesResource(http);
  }

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/webhook_endpoints`, query: asQuery(query), ...options });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints`, body, ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/webhook_endpoints/${encodeURIComponent(id)}`, ...options });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `/webhook_endpoints/${encodeURIComponent(id)}`, body, ...options });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "DELETE", path: `/webhook_endpoints/${encodeURIComponent(id)}`, ...options });
  }

  replay(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints/${encodeURIComponent(id)}/replay`, body, ...options });
  }

  rollSecret(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints/${encodeURIComponent(id)}/roll_secret`, body, ...options });
  }

  test(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/webhook_endpoints/${encodeURIComponent(id)}/test`, body, ...options });
  }
}
