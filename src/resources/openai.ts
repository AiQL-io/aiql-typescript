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

export class OpenAIChatResource {
  constructor(private readonly http: HttpClient) {}

  completions(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/chat/completions`,
      body,
      ...options,
    });
  }
}

export class OpenAIAudioResource {
  constructor(private readonly http: HttpClient) {}

  transcriptions(body?: FormData | Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/audio/transcriptions`,
      ...(body instanceof FormData ? { formData: body } : body !== undefined ? { body } : {}),
      ...options,
    });
  }
}

export class OpenAIResource {
  readonly chat: OpenAIChatResource;
  readonly audio: OpenAIAudioResource;

  constructor(private readonly http: HttpClient) {
    this.chat = new OpenAIChatResource(http);
    this.audio = new OpenAIAudioResource(http);
  }

  responses(body?: unknown, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "POST",
      path: `/responses`,
      body,
      ...options,
    });
  }

  models(query?: ListParams & Record<string, unknown>, options?: RequestOptions): Promise<unknown> {
    return this.http.request({
      method: "GET",
      path: `/models`,
      query: asQuery(query),
      ...options,
    });
  }
}
