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

The [AiQL TypeScript SDK](https://docs.aiql.io/sdks/typescript) (`@aiql.io/sdk`) is a typed client for the AiQL API. Use it from Node.js or the browser to manage workspaces, ingest documents, run queries, and call convert/split/shape/extract tools.

To learn more, check out the [Documentation](https://docs.aiql.io/sdks/typescript).

## Installation

You will need Node.js 18+ and npm (or another package manager) installed on your local development machine.

```shell
npm install @aiql.io/sdk
```

## Quickstart

```ts
import { AiQL } from "@aiql.io/sdk";

const client = new AiQL({
  apiKey: process.env.AIQL_API_KEY,
  workspaceId: process.env.AIQL_WORKSPACE_ID,
});

const workspaces = await client.workspaces.list();

const ingestion = await client.ingestions.create({
  workspaceId: "ws_3a1b",
  url: "https://example.com/report.pdf",
  metadata: { customerId: "abc" },
});

const query = await client.queries.create({
  workspaceId: "ws_3a1b",
  content: "count events grouped by day",
});
```

`apiKey` defaults to `process.env.AIQL_API_KEY`. `baseUrl` defaults to `https://api.aiql.io`. Pass `workspaceId` on the client or per call; workspace-scoped routes send it as the `AiQL-Workspace` header.

## Resources

| Resource | Methods |
|----------|---------|
| `workspaces` | `list`, `create`, `get`, `update`, `delete` |
| `ingestions` | `list`, `create`, `get`, `delete`, `cancel`, `retry` |
| `queries` | `list`, `create`, `get`, `delete`, `sources` |
| `sources` | `list`, `get`, `chunks`, `pages`, `graph`, `chunkElements` |
| `canvases` | `list`, `create`, `get`, `update`, `delete` |
| `dashboards` | `list`, `create`, `get`, `update`, `delete` |
| `requests` | `list`, `mine`, `create`, `get`, `update`, `transition`, `delete` |
| `requests.changes` | `create`, `delete` |
| `requests.reviews` | `list`, `create`, `update`, `submit` |
| `requests.reviews.comments` | `create` |
| `tools` | `convert`, `split`, `shape`, `extract` |
| `health` | `check` |

List methods return `{ data, next_cursor, has_more }` and accept `{ limit?, cursor? }`.

## File uploads

`ingestions.create` accepts either a `url` or a `file` (`Blob`, `File`, `Uint8Array`, or `ArrayBuffer`):

```ts
const uploaded = await client.ingestions.create({
  workspaceId: "ws_3a1b",
  file: await fs.openAsBlob("report.pdf"),
  metadata: { customerId: "abc" },
});
```

Node readable streams (for example `fs.createReadStream`) are not passed through directly. Buffer the file first, or use `fs.openAsBlob` on Node 20+.

## Errors

Failed responses throw `AiqlError` with `status` and `detail` from the API body.

```ts
import { AiQL, AiqlError } from "@aiql.io/sdk";

try {
  await client.workspaces.get("missing");
} catch (error) {
  if (error instanceof AiqlError) {
    console.error(error.status, error.detail);
  }
}
```

## Authors

This library is created by [AiQL](https://aiql.io), with contributions from the [open source community](https://github.com/AiQL-io/aiql-typescript/graphs/contributors).
