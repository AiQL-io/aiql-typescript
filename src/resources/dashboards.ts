import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  Dashboard,
  DashboardCreateParams,
  DashboardUpdateParams,
  ListParams,
  WorkspaceScoped,
} from "../types";

export class DashboardsResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListParams = {}): Promise<Page<Dashboard>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/dashboards",
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  create(params: DashboardCreateParams): Promise<Dashboard> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: "/dashboards",
      workspaceId,
      body: {
        title: params.title,
        description: params.description,
      },
    });
  }

  get(id: string, params: WorkspaceScoped = {}): Promise<Dashboard> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/dashboards/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  update(
    id: string,
    params: DashboardUpdateParams & WorkspaceScoped,
  ): Promise<Dashboard> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "PATCH",
      path: `/dashboards/${encodeURIComponent(id)}`,
      workspaceId,
      body: {
        title: params.title,
        description: params.description,
      },
    });
  }

  delete(id: string, params: WorkspaceScoped = {}): Promise<void> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "DELETE",
      path: `/dashboards/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }
}
