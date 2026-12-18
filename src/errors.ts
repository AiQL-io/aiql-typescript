export type AiQLErrorBody = {
  type?: string;
  code?: string;
  message?: string;
  param?: string | null;
  request_id?: string | null;
  billing_url?: string | null;
};

export class AiQLError extends Error {
  readonly status: number;
  readonly type: string | null;
  readonly code: string | null;
  readonly param: string | null;
  readonly requestId: string | null;
  readonly body: unknown;
  readonly headers: Headers;

  constructor(
    status: number,
    body: unknown,
    headers: Headers = new Headers(),
    message?: string,
  ) {
    const error =
      body &&
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof (body as { error: unknown }).error === "object" &&
      (body as { error: unknown }).error !== null
        ? ((body as { error: AiQLErrorBody }).error as AiQLErrorBody)
        : null;

    super(
      message ??
        error?.message ??
        (typeof body === "string"
          ? body
          : `AiQL API request failed with status ${status}`),
    );
    this.name = "AiQLError";
    this.status = status;
    this.type = error?.type ?? null;
    this.code = error?.code ?? null;
    this.param = error?.param ?? null;
    this.requestId =
      error?.request_id ?? headers.get("AiQL-Request-Id") ?? headers.get("aiql-request-id");
    this.body = body;
    this.headers = headers;
  }
}

export class AuthenticationError extends AiQLError {
  constructor(status: number, body: unknown, headers?: Headers) {
    super(status, body, headers);
    this.name = "AuthenticationError";
  }
}

export class PermissionError extends AiQLError {
  constructor(status: number, body: unknown, headers?: Headers) {
    super(status, body, headers);
    this.name = "PermissionError";
  }
}

export class NotFoundError extends AiQLError {
  constructor(status: number, body: unknown, headers?: Headers) {
    super(status, body, headers);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends AiQLError {
  constructor(status: number, body: unknown, headers?: Headers) {
    super(status, body, headers);
    this.name = "ValidationError";
  }
}

export class ConflictError extends AiQLError {
  readonly retryAfter: number | null;

  constructor(status: number, body: unknown, headers: Headers = new Headers()) {
    super(status, body, headers);
    this.name = "ConflictError";
    this.retryAfter = parseRetryAfterSeconds(headers.get("Retry-After"));
  }
}

export class RateLimitError extends AiQLError {
  readonly retryAfter: number | null;

  constructor(status: number, body: unknown, headers: Headers = new Headers()) {
    super(status, body, headers);
    this.name = "RateLimitError";
    this.retryAfter = parseRetryAfterSeconds(headers.get("Retry-After"));
  }
}

export class ServerError extends AiQLError {
  constructor(status: number, body: unknown, headers?: Headers) {
    super(status, body, headers);
    this.name = "ServerError";
  }
}

export class WebhookSignatureError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WebhookSignatureError";
  }
}

export function errorFromResponse(
  status: number,
  body: unknown,
  headers: Headers,
): AiQLError {
  if (status === 401) return new AuthenticationError(status, body, headers);
  if (status === 403) return new PermissionError(status, body, headers);
  if (status === 404) return new NotFoundError(status, body, headers);
  if (status === 400 || status === 422) return new ValidationError(status, body, headers);
  if (status === 409) return new ConflictError(status, body, headers);
  if (status === 429) return new RateLimitError(status, body, headers);
  if (status >= 500) return new ServerError(status, body, headers);
  return new AiQLError(status, body, headers);
}

export function parseRetryAfterSeconds(value: string | null): number | null {
  if (value == null || value === "") return null;
  const asNumber = Number(value);
  if (Number.isFinite(asNumber)) return asNumber;
  const asDate = Date.parse(value);
  if (Number.isNaN(asDate)) return null;
  return Math.max(0, (asDate - Date.now()) / 1000);
}
