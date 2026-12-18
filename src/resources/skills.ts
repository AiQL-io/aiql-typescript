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

export class SkillsResource {
  constructor(private readonly http: HttpClient) {}

  list(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/skills`,
      query: asQuery(query),
      ...options,
    });
  }

  create(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/skills`,
      body,
      ...options,
    });
  }

  "import"(
    body: BodyInit | Uint8Array | ArrayBuffer | string,
    options?: RequestOptions & { contentType?: string },
  ): Promise<unknown> {
    const contentType = options?.contentType ?? "application/zip";
    const { contentType: _ct, ...rest } = options ?? {};
    const rawBody =
      typeof body === "string" || body instanceof Uint8Array || ArrayBuffer.isView(body) || body instanceof ArrayBuffer
        ? (body as BodyInit)
        : (body as BodyInit);
    return this.http.request({
      method: "POST",
      path: `/skills/import`,
      rawBody,
      contentType,
      ...rest,
    });
  }

  get(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/skills/${encodeURIComponent(id)}`,
      ...options,
    });
  }

  update(id: string, body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "PATCH",
      path: `/skills/${encodeURIComponent(id)}`,
      body,
      ...options,
    });
  }

  delete(id: string, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "DELETE",
      path: `/skills/${encodeURIComponent(id)}`,
      ...options,
    });
  }

}
