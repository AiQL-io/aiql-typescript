import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  Canvas,
  CanvasCreateParams,
  CanvasUpdateParams,
  ListParams,
  WorkspaceScoped,
} from "../types";

export class CanvasesResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListParams = {}): Promise<Page<Canvas>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/canvases",
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  create(params: CanvasCreateParams): Promise<Canvas> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: "/canvases",
      workspaceId,
      body: {
        title: params.title,
        description: params.description,
      },
    });
  }

  get(id: string, params: WorkspaceScoped = {}): Promise<Canvas> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/canvases/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  update(
    id: string,
    params: CanvasUpdateParams & WorkspaceScoped,
  ): Promise<Canvas> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "PATCH",
      path: `/canvases/${encodeURIComponent(id)}`,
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
      path: `/canvases/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }
}
