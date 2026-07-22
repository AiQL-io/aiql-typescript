import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  ListParams,
  Source,
  SourceChunk,
  SourceDetail,
  SourceElement,
  SourceGraph,
  SourcePage,
  WorkspaceScoped,
} from "../types";

export class SourcesResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListParams = {}): Promise<Page<Source>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/sources",
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  get(id: string, params: WorkspaceScoped = {}): Promise<SourceDetail> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/sources/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  chunks(
    id: string,
    params: ListParams = {},
  ): Promise<Page<SourceChunk>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/sources/${encodeURIComponent(id)}/chunks`,
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  pages(id: string, params: ListParams = {}): Promise<Page<SourcePage>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/sources/${encodeURIComponent(id)}/pages`,
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  graph(id: string, params: WorkspaceScoped = {}): Promise<SourceGraph> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/sources/${encodeURIComponent(id)}/graph`,
      workspaceId,
    });
  }

  chunkElements(
    id: string,
    chunkId: string,
    params: WorkspaceScoped = {},
  ): Promise<SourceElement[]> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/sources/${encodeURIComponent(id)}/chunks/${encodeURIComponent(chunkId)}/elements`,
      workspaceId,
    });
  }
}
