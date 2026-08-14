import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  ListParams,
  Query,
  QueryCreateParams,
  QuerySource,
  WorkspaceScoped,
} from "../types";

export class QueriesResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListParams = {}): Promise<Page<Query>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/queries",
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  create(params: QueryCreateParams): Promise<Query> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: "/queries",
      workspaceId,
      body: {
        content: params.content,
        ...(params.parent_id ? { parent_id: params.parent_id } : {}),
        ...(params.mode ? { mode: params.mode } : {}),
        ...(params.visualize != null ? { visualize: params.visualize } : {}),
        ...(params.interactive != null
          ? { interactive: params.interactive }
          : {}),
        ...(params.context ? { context: params.context } : {}),
        ...(params.tool_results ? { tool_results: params.tool_results } : {}),
      },
    });
  }

  get(id: string, params: WorkspaceScoped = {}): Promise<Query> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/queries/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  delete(id: string, params: WorkspaceScoped = {}): Promise<void> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "DELETE",
      path: `/queries/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  sources(
    id: string,
    params: WorkspaceScoped = {},
  ): Promise<QuerySource[]> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/queries/${encodeURIComponent(id)}/sources`,
      workspaceId,
    });
  }
}
