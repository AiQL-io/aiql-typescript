export { AiQL, extractResponseMetadata } from "./client.js";
export type { RequestOptions, ResponseMetadata } from "./client.js";

export type {
  AiQLOptions,
  FetchLike,
  ListParams,
  QueryParams,
} from "./types.js";

export {
  AiQLError,
  AuthenticationError,
  PermissionError,
  NotFoundError,
  ValidationError,
  ConflictError,
  RateLimitError,
  ServerError,
  WebhookSignatureError,
} from "./errors.js";
export type { AiQLErrorBody } from "./errors.js";

export {
  verifyWebhookSignature,
  constructWebhookEvent,
} from "./webhooks.js";
export type {
  VerifyWebhookSignatureOptions,
  WebhookEvent,
} from "./webhooks.js";

export * as webhooks from "./webhooks.js";

export type { paths, components, operations } from "./generated/openapi.js";
export { SDK_COVERED_OPERATIONS } from "./generated/sdk-coverage.js";
export { OPENAPI_OPERATIONS } from "./generated/coverage.js";

export {
  DEFAULT_BASE_URL,
  DEFAULT_VERSION,
} from "./core/http.js";
