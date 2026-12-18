import { describe, expect, it, vi } from "vitest";
import { RateLimitError, ConflictError, ServerError } from "../src/index.js";
import { createClient, createMockFetch, jsonResponse } from "./helpers.js";

describe("retries", () => {
  it("retries 429 using Retry-After seconds", async () => {
    vi.useFakeTimers();
    let n = 0;
    const { fetch, calls } = createMockFetch(() => {
      n += 1;
      if (n === 1) {
        return jsonResponse(
          429,
          { error: { type: "rate_limit", code: "rate_limited", message: "slow down" } },
          { "Retry-After": "1" },
        );
      }
      return jsonResponse(200, { object: "list", data: [] });
    });
    const client = createClient(fetch);
    const promise = client.slices.list();
    await vi.advanceTimersByTimeAsync(1000);
    const result = await promise;
    expect(result).toEqual({ object: "list", data: [] });
    expect(calls).toHaveLength(2);
    vi.useRealTimers();
  });

  it("retries 429 without Retry-After using exponential backoff", async () => {
    vi.useFakeTimers();
    let n = 0;
    const { fetch, calls } = createMockFetch(() => {
      n += 1;
      if (n < 3) {
        return jsonResponse(
          429,
          { error: { type: "rate_limit", code: "too_many_requests", message: "busy" } },
        );
      }
      return jsonResponse(200, { ok: true });
    });
    const client = createClient(fetch);
    const promise = client.account.me();
    await vi.advanceTimersByTimeAsync(60_000);
    await promise;
    expect(calls.length).toBeGreaterThanOrEqual(3);
    vi.useRealTimers();
  });

  it("retries 409 when Retry-After is present", async () => {
    vi.useFakeTimers();
    let n = 0;
    const { fetch, calls } = createMockFetch(() => {
      n += 1;
      if (n === 1) {
        return jsonResponse(
          409,
          { error: { type: "conflict", code: "conflict", message: "busy" } },
          { "Retry-After": "2" },
        );
      }
      return jsonResponse(200, { id: "ok" });
    });
    const client = createClient(fetch);
    const promise = client.slices.create({ name: "A" });
    await vi.advanceTimersByTimeAsync(2000);
    await promise;
    expect(calls).toHaveLength(2);
    vi.useRealTimers();
  });

  it("retries 5xx on safe methods", async () => {
    vi.useFakeTimers();
    let n = 0;
    const { fetch, calls } = createMockFetch(() => {
      n += 1;
      if (n === 1) {
        return jsonResponse(
          503,
          { error: { type: "api_error", code: "upstream", message: "down" } },
        );
      }
      return jsonResponse(200, { id: "usr_1" });
    });
    const client = createClient(fetch);
    const promise = client.account.me();
    await vi.advanceTimersByTimeAsync(60_000);
    await promise;
    expect(calls).toHaveLength(2);
    vi.useRealTimers();
  });

  it("retries 5xx on POST when Idempotency-Key is present", async () => {
    vi.useFakeTimers();
    let n = 0;
    const { fetch, calls } = createMockFetch(() => {
      n += 1;
      if (n === 1) {
        return jsonResponse(
          500,
          { error: { type: "api_error", code: "boom", message: "err" } },
        );
      }
      return jsonResponse(201, { id: "slc_1" });
    });
    const client = createClient(fetch);
    const promise = client.slices.create(
      { name: "A" },
      { idempotencyKey: "idem-1" },
    );
    await vi.advanceTimersByTimeAsync(60_000);
    await promise;
    expect(calls).toHaveLength(2);
    for (const call of calls) {
      expect(call.init?.headers).toMatchObject({
        "Idempotency-Key": "idem-1",
      });
    }
    vi.useRealTimers();
  });

  it("auto-generates Idempotency-Key on POST", async () => {
    const { fetch, calls } = createMockFetch(() =>
      jsonResponse(201, { id: "slc_1" }),
    );
    const client = createClient(fetch);
    await client.slices.create({ name: "A" });
    const headers = calls[0]?.init?.headers as Record<string, string>;
    expect(headers["Idempotency-Key"]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it("allows opting out of Idempotency-Key on POST", async () => {
    const { fetch, calls } = createMockFetch(() =>
      jsonResponse(201, { id: "slc_1" }),
    );
    const client = createClient(fetch);
    await client.slices.create({ name: "A" }, { idempotencyKey: null });
    const headers = calls[0]?.init?.headers as Record<string, string>;
    expect(headers["Idempotency-Key"]).toBeUndefined();
  });

  it("throws RateLimitError after exhausting retries", async () => {
    vi.useFakeTimers();
    const { fetch } = createMockFetch(() =>
      jsonResponse(
        429,
        { error: { type: "rate_limit", code: "rate_limited", message: "no" } },
        { "Retry-After": "1" },
      ),
    );
    const client = createClient(fetch, { maxRetries: 1 });
    const promise = client.account.me().catch((error: unknown) => error);
    await vi.advanceTimersByTimeAsync(60_000);
    const error = await promise;
    expect(error).toBeInstanceOf(RateLimitError);
    vi.useRealTimers();
  });

  it("maps conflict and server errors", async () => {
    const conflictFetch = createMockFetch(() =>
      jsonResponse(
        409,
        { error: { type: "conflict", code: "conflict", message: "no" } },
      ),
    );
    await expect(
      createClient(conflictFetch.fetch, { maxRetries: 0 }).slices.create({ name: "x" }),
    ).rejects.toBeInstanceOf(ConflictError);

    const serverFetch = createMockFetch(() =>
      jsonResponse(
        500,
        { error: { type: "api_error", code: "boom", message: "no" } },
      ),
    );
    await expect(
      createClient(serverFetch.fetch, { maxRetries: 0 }).account.me(),
    ).rejects.toBeInstanceOf(ServerError);
  });
});
