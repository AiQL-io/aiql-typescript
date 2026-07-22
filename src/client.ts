import { HttpClient } from "./core/http";
import { CanvasesResource } from "./resources/canvases";
import { DashboardsResource } from "./resources/dashboards";
import { HealthResource } from "./resources/health";
import { IngestionsResource } from "./resources/ingestions";
import { QueriesResource } from "./resources/queries";
import { RequestsResource } from "./resources/requests";
import { SourcesResource } from "./resources/sources";
import { ToolsResource } from "./resources/tools";
import { WorkspacesResource } from "./resources/workspaces";
import type { AiQLOptions } from "./types";

const DEFAULT_BASE_URL = "https://api.aiql.io";

function resolveApiKey(apiKey?: string): string {
  const resolved = apiKey ?? process.env.AIQL_API_KEY;
  if (!resolved) {
    throw new Error(
      "AIQL_API_KEY is required. Set the env var or pass apiKey to new AiQL().",
    );
  }
  return resolved;
}

export class AiQL {
  readonly workspaces: WorkspacesResource;
  readonly ingestions: IngestionsResource;
  readonly queries: QueriesResource;
  readonly sources: SourcesResource;
  readonly canvases: CanvasesResource;
  readonly dashboards: DashboardsResource;
  readonly requests: RequestsResource;
  readonly tools: ToolsResource;
  readonly health: HealthResource;

  private readonly http: HttpClient;

  constructor(options: AiQLOptions = {}) {
    this.http = new HttpClient({
      apiKey: resolveApiKey(options.apiKey),
      baseUrl: options.baseUrl ?? DEFAULT_BASE_URL,
      workspaceId: options.workspaceId,
      fetch: options.fetch,
    });

    this.workspaces = new WorkspacesResource(this.http);
    this.ingestions = new IngestionsResource(this.http);
    this.queries = new QueriesResource(this.http);
    this.sources = new SourcesResource(this.http);
    this.canvases = new CanvasesResource(this.http);
    this.dashboards = new DashboardsResource(this.http);
    this.requests = new RequestsResource(this.http);
    this.tools = new ToolsResource(this.http);
    this.health = new HealthResource(this.http);
  }
}
