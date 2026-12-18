import { randomUUID } from "node:crypto";
import { errorFromResponse, parseRetryAfterSeconds } from "../errors.js";
import type {
  FetchLike,
  QueryParams,
  RequestOptions,
  ResponseMetadata,
} from "../types.js";

const DEFAULT_BASE_URL = "https://aiql-gateway.vercel.app/v2";
const DEFAULT_VERSION = "2026-12-13";
const MAX_RETRY_WAIT_MS = 30_000;

export type HttpClientOptions = {
  apiKey: string;
  baseUrl?: string;
  workspace?: string;
  version?: string;
  maxRetries?: number;
  fetch?: FetchLike;
  defaultHeaders?: Record<string, string>;
};

export type InternalRequest = {
  method: string;
  path: string;
  query?: QueryParams;
  body?: unknown;
  formData?: FormData;
  rawBody?: BodyInit;
  contentType?: string | null;
  stream?: boolean;
} & RequestOptions;

function resolveEnv(name: string): string | undefined {
  if (typeof process === "undefined" || !process.env) return undefined;
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

export function resolveApiKey(apiKey?: string): string {
  const resolved = apiKey ?? resolveEnv("AIQL_API_KEY");
  if (!resolved) {
    throw new Error(
      "AIQL_API_KEY is required. Set the env var or pass apiKey to new AiQL().",
    );
  }
  return resolved;
}

export function resolveBaseUrl(baseUrl?: string): string {
  return (baseUrl ?? resolveEnv("AIQL_BASE_URL") ?? DEFAULT_BASE_URL).replace(
    /\/$/,
    "",
  );
}

export function resolveWorkspace(workspace?: string): string | undefined {
  return workspace ?? resolveEnv("AIQL_WORKSPACE");
}

export function extractResponseMetadata(
  response: Response,
): ResponseMetadata {
  const headers = response.headers;
  return {
    status: response.status,
    headers,
    aiqlVersion: headers.get("AiQL-Version") ?? headers.get("aiql-version"),
    aiqlLatestVersion:
      headers.get("AiQL-Latest-Version") ?? headers.get("aiql-latest-version"),
    requestId: headers.get("AiQL-Request-Id") ?? headers.get("aiql-request-id"),
    rateLimit: headers.get("RateLimit") ?? headers.get("ratelimit"),
    rateLimitPolicy:
      headers.get("RateLimit-Policy") ?? headers.get("ratelimit-policy"),
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function exponentialBackoffMs(attempt: number): number {
  const base = Math.min(MAX_RETRY_WAIT_MS, 250 * 2 ** attempt);
  const jitter = Math.floor(Math.random() * 250);
  return Math.min(MAX_RETRY_WAIT_MS, base + jitter);
}

function retryAfterMs(headers: Headers): number | null {
  const seconds = parseRetryAfterSeconds(headers.get("Retry-After"));
  if (seconds == null) return null;
  return Math.min(MAX_RETRY_WAIT_MS, Math.max(0, seconds * 1000));
}

function isSafeMethod(method: string): boolean {
  return method === "GET" || method === "HEAD" || method === "OPTIONS";
}

function shouldRetry(
  method: string,
  status: number | null,
  headers: Headers | null,
  idempotencyKey: string | null | undefined,
  error: unknown,
): boolean {
  if (status === 429) return true;
  if (status === 409 && headers && headers.get("Retry-After")) return true;
  if (status != null && status >= 500) {
    return isSafeMethod(method) || Boolean(idempotencyKey);
  }
  if (status == null && error) {
    return isSafeMethod(method) || Boolean(idempotencyKey);
  }
  return false;
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return undefined;
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export class HttpClient {
  readonly apiKey: string;
  readonly baseUrl: string;
  readonly workspace?: string;
  readonly version: string;
  readonly maxRetries: number;
  private readonly fetchImpl: FetchLike;
  private readonly defaultHeaders: Record<string, string>;
  private _lastResponse: ResponseMetadata | null = null;

  constructor(options: HttpClientOptions) {
    this.apiKey = options.apiKey;
    this.baseUrl = resolveBaseUrl(options.baseUrl);
    this.workspace = options.workspace;
    this.version = options.version ?? DEFAULT_VERSION;
    this.maxRetries = options.maxRetries ?? 3;
    this.fetchImpl = options.fetch ?? fetch;
    this.defaultHeaders = options.defaultHeaders ?? {};
  }

  get lastResponse(): ResponseMetadata | null {
    return this._lastResponse;
  }

  async request<T>(input: InternalRequest): Promise<T> {
    const result = await this.requestWithResponse<T>(input);
    return result.data;
  }

  async requestWithResponse<T>(
    input: InternalRequest,
  ): Promise<{ data: T; response: ResponseMetadata }> {
    const method = (input.method ?? "GET").toUpperCase();
    const maxRetries = input.maxRetries ?? this.maxRetries;

    let idempotencyKey: string | undefined;
    if (input.idempotencyKey === null) {
      idempotencyKey = undefined;
    } else if (typeof input.idempotencyKey === "string") {
      idempotencyKey = input.idempotencyKey;
    } else if (method === "POST") {
      idempotencyKey = randomUUID();
    }

    let attempt = 0;
    while (true) {
      try {
        const response = await this.sendOnce(method, input, idempotencyKey);
        const metadata = extractResponseMetadata(response);
        this._lastResponse = metadata;

        if (input.stream) {
          if (!response.ok) {
            const body = await readBody(response);
            throw errorFromResponse(response.status, body, response.headers);
          }
          return { data: response as T, response: metadata };
        }

        const body = await readBody(response);
        if (!response.ok) {
          const err = errorFromResponse(response.status, body, response.headers);
          if (
            attempt < maxRetries &&
            shouldRetry(method, response.status, response.headers, idempotencyKey, null)
          ) {
            const wait =
              response.status === 429
                ? (retryAfterMs(response.headers) ?? exponentialBackoffMs(attempt))
                : response.status === 409
                  ? (retryAfterMs(response.headers) ?? exponentialBackoffMs(attempt))
                  : exponentialBackoffMs(attempt);
            await sleep(wait);
            attempt += 1;
            continue;
          }
          throw err;
        }

        return { data: body as T, response: metadata };
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "status" in error &&
          typeof (error as { status: unknown }).status === "number"
        ) {
          throw error;
        }
        if (
          attempt < maxRetries &&
          shouldRetry(method, null, null, idempotencyKey, error)
        ) {
          await sleep(exponentialBackoffMs(attempt));
          attempt += 1;
          continue;
        }
        throw error;
      }
    }
  }

  private async sendOnce(
    method: string,
    input: InternalRequest,
    idempotencyKey: string | undefined,
  ): Promise<Response> {
    const url = new URL(`${this.baseUrl}${input.path}`);
    if (input.query) {
      for (const [key, value] of Object.entries(input.query)) {
        if (value === undefined || value === null) continue;
        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...this.defaultHeaders,
      ...input.headers,
    };

    headers.Authorization = `Bearer ${this.apiKey}`;
    headers["AiQL-Version"] = input.version ?? this.version;

    const workspace =
      input.workspace === null
        ? undefined
        : (input.workspace ?? this.workspace);
    if (workspace) {
      headers["AiQL-Workspace"] = workspace;
    }

    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }

    let body: BodyInit | undefined;
    if (input.formData) {
      body = input.formData;
    } else if (input.rawBody !== undefined) {
      body = input.rawBody;
      if (input.contentType) {
        headers["Content-Type"] = input.contentType;
      }
    } else if (input.body !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(input.body);
    }

    return this.fetchImpl(url.toString(), {
      method,
      headers,
      body,
      signal: input.signal,
    });
  }
}

export { DEFAULT_BASE_URL, DEFAULT_VERSION, MAX_RETRY_WAIT_MS };
