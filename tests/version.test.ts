import { describe, expect, it } from "vitest";
import { createClient, createMockFetch, jsonResponse } from "./helpers.js";

describe("AiQL-Version header", () => {
  it("sends the default version 2026-12-13", async () => {
    const { fetch, calls } = createMockFetch(() =>
      jsonResponse(200, { id: "usr_1" }),
    );
    const client = createClient(fetch);
    await client.account.me();
    expect(calls[0]?.init?.headers).toMatchObject({
      "AiQL-Version": "2026-12-13",
    });
  });

  it("allows a client-level version override", async () => {
    const { fetch, calls } = createMockFetch(() =>
      jsonResponse(200, { id: "usr_1" }),
    );
    const client = createClient(fetch, { version: "2026-01-01" });
    await client.account.me();
    expect(calls[0]?.init?.headers).toMatchObject({
      "AiQL-Version": "2026-01-01",
    });
  });

  it("allows a per-request version override", async () => {
    const { fetch, calls } = createMockFetch(() =>
      jsonResponse(200, { id: "usr_1" }),
    );
    const client = createClient(fetch, { version: "2026-01-01" });
    await client.account.me({ version: "2026-06-01" });
    expect(calls[0]?.init?.headers).toMatchObject({
      "AiQL-Version": "2026-06-01",
    });
  });

  it("exposes response metadata helpers", async () => {
    const { fetch } = createMockFetch(() =>
      jsonResponse(
        200,
        { id: "usr_1" },
        {
          "AiQL-Version": "2026-12-13",
          "AiQL-Latest-Version": "2026-12-20",
          "AiQL-Request-Id": "req_abc",
          RateLimit: "100;w=60",
          "RateLimit-Policy": "100;w=60",
        },
      ),
    );
    const client = createClient(fetch);
    await client.account.me();
    expect(client.lastResponse).toMatchObject({
      aiqlVersion: "2026-12-13",
      aiqlLatestVersion: "2026-12-20",
      requestId: "req_abc",
      rateLimit: "100;w=60",
      rateLimitPolicy: "100;w=60",
    });
  });
});
