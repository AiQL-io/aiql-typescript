import type { HttpClient } from "../core/http";
import type { Page } from "../core/pagination";
import type {
  Ingestion,
  IngestionCreateParams,
  IngestionDeleteParams,
  IngestionFile,
  ListParams,
  WorkspaceScoped,
} from "../types";

function toBlob(file: IngestionFile, filename?: string): Blob {
  if (typeof Blob !== "undefined" && file instanceof Blob) {
    return file;
  }
  if (file instanceof ArrayBuffer) {
    return new Blob([file]);
  }
  if (ArrayBuffer.isView(file)) {
    return new Blob([file as BlobPart]);
  }
  void filename;
  return new Blob([file as BlobPart]);
}

export class IngestionsResource {
  constructor(private readonly http: HttpClient) {}

  list(params: ListParams = {}): Promise<Page<Ingestion>> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: "/ingestions",
      workspaceId,
      query: { limit: params.limit, cursor: params.cursor },
    });
  }

  async create(params: IngestionCreateParams): Promise<Ingestion> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);

    if (params.file !== undefined) {
      const formData = new FormData();
      const blob = toBlob(params.file, params.filename);
      const filename =
        params.filename ??
        (typeof File !== "undefined" && params.file instanceof File
          ? params.file.name
          : "upload");
      formData.append("file", blob, filename);
      if (params.metadata !== undefined) {
        formData.append("metadata", JSON.stringify(params.metadata));
      }
      return this.http.request({
        method: "POST",
        path: "/ingestions",
        workspaceId,
        formData,
      });
    }

    if (!params.url) {
      throw new Error("Either url or file is required to create an ingestion.");
    }

    return this.http.request({
      method: "POST",
      path: "/ingestions",
      workspaceId,
      body: {
        url: params.url,
        metadata: params.metadata,
      },
    });
  }

  get(id: string, params: WorkspaceScoped = {}): Promise<Ingestion> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "GET",
      path: `/ingestions/${encodeURIComponent(id)}`,
      workspaceId,
    });
  }

  delete(id: string, params: IngestionDeleteParams = {}): Promise<void> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "DELETE",
      path: `/ingestions/${encodeURIComponent(id)}`,
      workspaceId,
      query: params.force ? { force: true } : undefined,
    });
  }

  cancel(id: string, params: WorkspaceScoped = {}): Promise<Ingestion> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/ingestions/${encodeURIComponent(id)}/cancel`,
      workspaceId,
    });
  }

  retry(id: string, params: WorkspaceScoped = {}): Promise<Ingestion> {
    const workspaceId = this.http.requireWorkspaceId(params.workspaceId);
    return this.http.request({
      method: "POST",
      path: `/ingestions/${encodeURIComponent(id)}/retry`,
      workspaceId,
    });
  }
}
