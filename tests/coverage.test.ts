import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OPENAPI_OPERATIONS, SDK_COVERED_OPERATIONS } from "../src/index.js";

describe("OpenAPI coverage", () => {
  it("pins openapi/openapi.json with 104 paths and 22 tags", () => {
    const spec = JSON.parse(
      readFileSync(join(process.cwd(), "openapi", "openapi.json"), "utf8"),
    ) as { paths: Record<string, unknown>; tags: unknown[] };
    expect(Object.keys(spec.paths)).toHaveLength(104);
    expect(spec.tags).toHaveLength(22);
  });

  it("covers every path+method in the OpenAPI document", () => {
    const covered = new Set(
      SDK_COVERED_OPERATIONS.map((op) => `${op.method} ${op.path}`),
    );
    const missing = OPENAPI_OPERATIONS.filter(
      (op) => !covered.has(`${op.method} ${op.path}`),
    );
    expect(missing).toEqual([]);
  });
});
