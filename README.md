<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo-dark.svg" />
    <img src="./assets/logo.svg" alt="AiQL" width="180" />
  </picture>
</p>

<p align="center">
  <a href="https://github.com/AiQL-io/aiql-python">Python</a>
  &nbsp;·&nbsp;
  <b>TypeScript</b>
  &nbsp;·&nbsp;
  <a href="https://github.com/AiQL-io/aiql-react">React</a>
</p>

# AiQL TypeScript SDK

The [AiQL TypeScript SDK](https://docs.aiql.io/sdks/typescript) (`@aiql.io/sdk`) is a typed client for **AiQL API v2**. Use it from Node.js 18+ to manage workspaces, sources, knowledge, artifacts, automations, webhooks, and more.

## Installation

```shell
npm install @aiql.io/sdk
```

## Quickstart (API v2)

```ts
import { AiQL } from "@aiql.io/sdk";

const client = new AiQL({
  apiKey: process.env.AIQL_API_KEY,
  workspace: process.env.AIQL_WORKSPACE,
});

const me = await client.account.me();
const slices = await client.slices.list();
```

Defaults:

| Option | Default | Env override |
|--------|---------|--------------|
| `apiKey` | required | `AIQL_API_KEY` |
| `baseUrl` | `https://aiql-gateway.vercel.app/v2` | `AIQL_BASE_URL` |
| `workspace` | optional | `AIQL_WORKSPACE` |
| `version` | `2026-12-13` | — |
| `maxRetries` | `3` | — |

`workspace` is sent as the `AiQL-Workspace` header (overridable per request). Do not assume `api.aiql.io` — the SDK defaults to the v2 gateway URL above.

## AiQL-Version

Every request sends `AiQL-Version` (default `2026-12-13`). Override it on the client or per request. Response metadata is available on `client.lastResponse`:

```ts
const client = new AiQL({
  apiKey: process.env.AIQL_API_KEY,
  version: "2026-12-13",
});

await client.account.me({ version: "2026-12-13" });

console.log(client.lastResponse?.aiqlVersion);
console.log(client.lastResponse?.aiqlLatestVersion);
console.log(client.lastResponse?.requestId);
console.log(client.lastResponse?.rateLimit);
console.log(client.lastResponse?.rateLimitPolicy);
```

## Retries

The client retries `429`, `409` (when `Retry-After` is present), transient `5xx`, and network errors:

- Configurable `maxRetries` (default `3`), wait capped at `30_000` ms.
- On `429` with `Retry-After` (seconds or HTTP-date): wait `min(retryAfterMs, 30_000)`.
- On `429` without `Retry-After`: exponential backoff with jitter (capped at 30s).
- `5xx` / network retries apply to safe methods, or any request that has an `Idempotency-Key`.

POSTs automatically receive an `Idempotency-Key` (`crypto.randomUUID()`). Pass `idempotencyKey` to override, or `idempotencyKey: null` to opt out.

## Webhook verification

```ts
import {
  verifyWebhookSignature,
  constructWebhookEvent,
  webhooks,
} from "@aiql.io/sdk";

const event = constructWebhookEvent(
  requestBody,           // raw body string/Buffer
  requestHeaders["aiql-signature"],
  endpointSecret,
);

// or
verifyWebhookSignature({
  payload: requestBody,
  header: requestHeaders["aiql-signature"],
  secret: endpointSecret,
  toleranceSeconds: 300,
});

// also available as webhooks.verifyWebhookSignature / webhooks.constructWebhookEvent
```

Header format: `AiQL-Signature: t=<unix>,v1=<hex>[,v1=<hex>...]`. During secret rotation (`roll_secret`), multiple `v1` values may be present — verification passes if **any** matches HMAC-SHA256 of `${t}.${rawBody}` (timing-safe).

## Examples

### Service accounts

```ts
const accounts = await client.serviceAccounts.list();
const account = await client.serviceAccounts.create({
  name: "crm-sync",
  role: "editor",
});
await client.serviceAccounts.delete(account.id);
```

### Slices

```ts
const slice = await client.slices.create({
  name: "support",
  description: "Support team view",
});
await client.slices.update(slice.id, { revision: slice.revision, name: "support-eu" });
```

### Skills

```ts
const skill = await client.skills.create({
  name: "triage",
  instructions: "Classify the ticket and propose a reply.",
});

await client.skills.import(skillMarkdown, { contentType: "text/markdown" });
```

### Automations

```ts
const automation = await client.automations.create({
  name: "nightly-digest",
  instructions: "Summarize new sources from the last day.",
});

const run = await client.automations.runs.create(automation.id, {
  input: "Focus on support tickets.",
});
await client.automations.runs.answer(automation.id, run.id, { answers: [] });
```

### Webhook endpoints

```ts
const endpoint = await client.webhooks.create({
  url: "https://example.com/aiql/hooks",
  events: ["*"],
});
await client.webhooks.rollSecret(endpoint.id);
await client.webhooks.test(endpoint.id);
```

## Resources

| Client property | Coverage |
|-----------------|----------|
| `account` | `/me` |
| `apiKeys` | `/api_keys` |
| `workspaces` | `/workspaces` |
| `members` | `/members` |
| `serviceAccounts` | `/service_accounts` |
| `sources` | `/sources`, `/reads` |
| `documents` | `/documents` |
| `knowledge` | `/knowledge/*` |
| `tools` | `/tools/*` |
| `openai` | `/chat/completions`, `/responses`, `/models`, `/audio/transcriptions` |
| `sessions` | `/sessions` |
| `artifacts` | boards, decks, sheets, analyses, pages, embed tokens |
| `operations` | `/operations` |
| `events` | `/events`, `/events/stream` |
| `webhooks` | `/webhook_endpoints` (+ deliveries, replay, roll_secret, test) |
| `connections` / `connectors` | `/connections`, `/connectors` |
| `sculpt` | sculpt runs, ontology, checks, proposals |
| `releases` | `/releases` |
| `issues` | `/issues` |
| `slices` | `/slices` |
| `skills` | `/skills` |
| `automations` | `/automations` (+ runs) |
| `usage` | `/usage` |

## Errors

```ts
import {
  AiQL,
  AiQLError,
  AuthenticationError,
  RateLimitError,
  ValidationError,
} from "@aiql.io/sdk";

try {
  await client.slices.get("missing");
} catch (error) {
  if (error instanceof RateLimitError) {
    console.error(error.retryAfter, error.code);
  } else if (error instanceof AiQLError) {
    console.error(error.status, error.code, error.requestId);
  }
}
```

Typed classes: `AiQLError`, `AuthenticationError` (401), `PermissionError` (403), `NotFoundError` (404), `ValidationError` (400/422), `ConflictError` (409), `RateLimitError` (429), `ServerError` (5xx), `WebhookSignatureError`.

## OpenAPI generation

The pinned OpenAPI 3.1 document lives at `openapi/openapi.json`. Regenerate types with:

```shell
npm run generate
```

This writes `src/generated/openapi.ts` via `openapi-typescript`.

## Development

```shell
npm ci
npm run typecheck
npm test
npm run build
```

## Authors

This library is created by [AiQL](https://aiql.io), with contributions from the [open source community](https://github.com/AiQL-io/aiql-typescript/graphs/contributors).
