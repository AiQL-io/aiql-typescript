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

class ArtifactCollection {
  constructor(protected readonly http: HttpClient, private readonly basePath: string) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: this.basePath, query: asQuery(query), ...options });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "GET", path: `${this.basePath}/${encodeURIComponent(id)}`, ...options });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "PATCH", path: `${this.basePath}/${encodeURIComponent(id)}`, body, ...options });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "DELETE", path: `${this.basePath}/${encodeURIComponent(id)}`, ...options });
  }

  export(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `${this.basePath}/${encodeURIComponent(id)}/export`, body, ...options });
  }
}

export class AnalysesResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/analyses"); }
}
export class BoardsResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/boards"); }
}
export class DecksResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/decks"); }
}
export class PagesResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/pages"); }
}
export class SheetsResource extends ArtifactCollection {
  constructor(http: HttpClient) { super(http, "/sheets"); }
}

export class EmbedTokensResource {
  constructor(private readonly http: HttpClient) {}

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({ method: "POST", path: `/embed_tokens`, body, ...options });
  }
}

export class ArtifactsResource {
  readonly analyses: AnalysesResource;
  readonly boards: BoardsResource;
  readonly decks: DecksResource;
  readonly sheets: SheetsResource;
  readonly pages: PagesResource;
  readonly embedTokens: EmbedTokensResource;

  constructor(http: HttpClient) {
    this.analyses = new AnalysesResource(http);
    this.boards = new BoardsResource(http);
    this.decks = new DecksResource(http);
    this.sheets = new SheetsResource(http);
    this.pages = new PagesResource(http);
    this.embedTokens = new EmbedTokensResource(http);
  }
}
