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

export class ToolsResource {
  constructor(private readonly http: HttpClient) {}

  read(body?: unknown, query?: Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/tools/read`,
      query: asQuery(query),
      body,
      ...options,
    });
  }

  transcribe(
    body?: BodyInit | Uint8Array | ArrayBuffer | Record<string, unknown>,
    query?: Record<string, unknown>,
    options?: RequestOptions & { contentType?: string },
  ): Promise<unknown> {
    const contentType = options?.contentType;
    const { contentType: _ct, ...rest } = options ?? {};
    const isJsonObject =
      body !== undefined &&
      typeof body === "object" &&
      !(body instanceof Uint8Array) &&
      !(body instanceof ArrayBuffer) &&
      !ArrayBuffer.isView(body) &&
      !(typeof Blob !== "undefined" && body instanceof Blob) &&
      !(typeof FormData !== "undefined" && body instanceof FormData);
    if (isJsonObject) {
      return this.http.request({
        method: "POST",
        path: `/tools/transcribe`,
        query: asQuery(query),
        body,
        ...rest,
      });
    }
    return this.http.request({
      method: "POST",
      path: `/tools/transcribe`,
      query: asQuery(query),
      rawBody: body as BodyInit | undefined,
      contentType: contentType ?? "application/octet-stream",
      ...rest,
    });
  }

  crawl(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/tools/crawl`,
      body,
      ...options,
    });
  }

  extract(body?: unknown, query?: Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/tools/extract`,
      query: asQuery(query),
      body,
      ...options,
    });
  }

  uploadUrl(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/tools/upload_url`,
      body,
      ...options,
    });
  }

  result(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/tools/results/${encodeURIComponent(id)}`,
      ...options,
    });
  }

}
