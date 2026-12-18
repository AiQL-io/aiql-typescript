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

export class SculptRunsResource {
  constructor(private readonly http: HttpClient) {}

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/sculpt_runs`, body, ...options });
  }
}

export class OntologyResource {
  constructor(private readonly http: HttpClient) {}

  getDraft(options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/ontology/draft`, ...options });
  }

  updateSettings(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `/ontology/settings`, body, ...options });
  }
}

export class ChecksResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/checks`, query: asQuery(query), ...options });
  }

  answer(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/checks/${encodeURIComponent(id)}/answer`, body, ...options });
  }
}

export class ProposalsResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/proposals`, query: asQuery(query), ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `/proposals/${encodeURIComponent(id)}`, ...options });
  }

  approve(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/proposals/${encodeURIComponent(id)}/approve`, body, ...options });
  }

  reject(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/proposals/${encodeURIComponent(id)}/reject`, body, ...options });
  }
}

export class SculptResource {
  readonly runs: SculptRunsResource;
  readonly ontology: OntologyResource;
  readonly checks: ChecksResource;
  readonly proposals: ProposalsResource;

  constructor(http: HttpClient) {
    this.runs = new SculptRunsResource(http);
    this.ontology = new OntologyResource(http);
    this.checks = new ChecksResource(http);
    this.proposals = new ProposalsResource(http);
  }
}
