#!/usr/bin/env node
/**
 * Generate TypeScript types from the pinned OpenAPI document.
 *
 *   npm run generate
 *
 * Reads openapi/openapi.json and writes:
 *   - src/generated/openapi.ts
 *   - src/generated/coverage.ts
 *
 * To refresh the pin from the live gateway:
 *   curl -sS https://aiql-gateway.vercel.app/v2/openapi.json -o openapi/openapi.json
 *   npm run generate
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const openapiPath = join(root, "openapi", "openapi.json");
const outDir = join(root, "src", "generated");
const typesOut = join(outDir, "openapi.ts");
const coverageOut = join(outDir, "coverage.ts");

mkdirSync(outDir, { recursive: true });

const spec = JSON.parse(readFileSync(openapiPath, "utf8"));
spec.components ??= {};
spec.components.schemas ??= {};

const SCHEMA_FIXES = {
  Order: {
    description: "`desc` (newest first, default) or `asc`.",
    enum: ["asc", "desc"],
    type: "string",
  },
  OwnerFilter: {
    description: "`me` (default) or `all` (workspace owners: every key bound to the workspace).",
    enum: ["me", "all"],
    type: "string",
  },
};

for (const [name, schema] of Object.entries(SCHEMA_FIXES)) {
  if (!spec.components.schemas[name]) {
    spec.components.schemas[name] = schema;
  }
}

const preparedPath = join(tmpdir(), `aiql-openapi-${process.pid}.json`);
writeFileSync(preparedPath, JSON.stringify(spec));

execFileSync(
  process.execPath,
  [
    join(root, "node_modules", "openapi-typescript", "bin", "cli.js"),
    preparedPath,
    "-o",
    typesOut,
  ],
  { stdio: "inherit" },
);

const operations = [];

for (const [path, methods] of Object.entries(spec.paths ?? {})) {
  for (const [method, operation] of Object.entries(methods ?? {})) {
    if (!["get", "post", "put", "patch", "delete", "head", "options"].includes(method)) {
      continue;
    }
    if (!operation || typeof operation !== "object") continue;
    operations.push({
      method: method.toUpperCase(),
      path,
      operationId: operation.operationId ?? null,
      tags: operation.tags ?? [],
    });
  }
}

operations.sort((a, b) =>
  a.path === b.path ? a.method.localeCompare(b.method) : a.path.localeCompare(b.path),
);

const coverageSource = `/* eslint-disable */
/**
 * Generated from openapi/openapi.json — do not edit by hand.
 * Re-run with: npm run generate
 */
export interface CoveredOperation {
  method: string;
  path: string;
  operationId: string | null;
  tags: string[];
}

export const OPENAPI_OPERATIONS: CoveredOperation[] = ${JSON.stringify(operations, null, 2)} as const;
`;

writeFileSync(coverageOut, coverageSource);
console.log(`Wrote ${typesOut}`);
console.log(`Wrote ${operations.length} operations to ${coverageOut}`);
