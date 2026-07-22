import { AiqlError } from "./errors";

export type FetchLike = typeof fetch;

export interface HttpClientOptions {
  apiKey: string;
  baseUrl: string;
  workspaceId?: string;
  fetch?: FetchLike;
}

export interface RequestOptions {
  method?: string;
  path: string;
  query?: Record<string, string | number | boolean | null | undefined>;
  body?: unknown;
  formData?: FormData;
  workspaceId?: string;
  auth?: boolean;
}

export class HttpClient {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly workspaceId?: string;
  private readonly fetchImpl: FetchLike;

  constructor(options: HttpClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.workspaceId = options.workspaceId;
    this.fetchImpl = options.fetch ?? fetch;
  }

  resolveWorkspaceId(workspaceId?: string): string | undefined {
    return workspaceId ?? this.workspaceId;
  }

  requireWorkspaceId(workspaceId?: string): string {
    const resolved = this.resolveWorkspaceId(workspaceId);
    if (!resolved) {
      throw new Error(
        "workspaceId is required. Pass it in the method options or set it on the AiQL client.",
      );
    }
    return resolved;
  }

  async request<T>(options: RequestOptions): Promise<T> {
    const url = new URL(`${this.baseUrl}${options.path}`);
    if (options.query) {
      for (const [key, value] of Object.entries(options.query)) {
        if (value === undefined || value === null) continue;
        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (options.auth !== false) {
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    const workspaceId = this.resolveWorkspaceId(options.workspaceId);
    if (workspaceId) {
      headers["AiQL-Workspace"] = workspaceId;
    }

    let body: BodyInit | undefined;
    if (options.formData) {
      body = options.formData;
    } else if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }

    const res = await this.fetchImpl(url.toString(), {
      method: options.method ?? "GET",
      headers,
      body,
    });

    if (res.status === 204) {
      return undefined as T;
    }

    const text = await res.text();
    let data: unknown = undefined;
    if (text) {
      try {
        data = JSON.parse(text) as unknown;
      } catch {
        data = text;
      }
    }

    if (!res.ok) {
      const detail =
        data && typeof data === "object" && data !== null && "detail" in data
          ? (data as { detail: unknown }).detail
          : data ?? res.statusText;
      throw new AiqlError(res.status, detail);
    }

    return data as T;
  }
}
