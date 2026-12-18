export type FetchLike = typeof fetch;

export type AiQLOptions = {
  apiKey?: string;
  baseUrl?: string;
  workspace?: string;
  version?: string;
  maxRetries?: number;
  fetch?: FetchLike;
  defaultHeaders?: Record<string, string>;
};

export type RequestOptions = {
  workspace?: string | null;
  version?: string;
  idempotencyKey?: string | null;
  headers?: Record<string, string>;
  signal?: AbortSignal;
  maxRetries?: number;
};

export type ResponseMetadata = {
  status: number;
  headers: Headers;
  aiqlVersion: string | null;
  aiqlLatestVersion: string | null;
  requestId: string | null;
  rateLimit: string | null;
  rateLimitPolicy: string | null;
};

export type ListParams = {
  limit?: number;
  cursor?: string | null;
  order?: string;
  created_after?: string;
  created_before?: string;
};

export type QueryParams = Record<
  string,
  string | number | boolean | null | undefined
>;
