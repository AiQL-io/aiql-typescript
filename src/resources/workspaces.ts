import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  ListParams,
  Workspace,
  WorkspaceCreateParams,
  WorkspaceUpdateParams,
} from "../types";

export class WorkspacesResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListParams = {}): Promise<Page<Workspace>> {
    return this.http.request({
      method: "GET",
      path: "/workspaces",
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  create(params: WorkspaceCreateParams): Promise<Workspace> {
    return this.http.request({
      method: "POST",
      path: "/workspaces",
      body: {
        name: params.name,
        description: params.description,
      },
    });
  }

  get(id: string): Promise<Workspace> {
    return this.http.request({
      method: "GET",
      path: `/workspaces/${encodeURIComponent(id)}`,
    });
  }

  update(id: string, params: WorkspaceUpdateParams): Promise<Workspace> {
    return this.http.request({
      method: "PATCH",
      path: `/workspaces/${encodeURIComponent(id)}`,
      body: {
        name: params.name,
        description: params.description,
      },
    });
  }

  delete(id: string): Promise<void> {
    return this.http.request({
      method: "DELETE",
      path: `/workspaces/${encodeURIComponent(id)}`,
    });
  }
}
