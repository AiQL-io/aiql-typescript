import { describe, expect, it } from "vitest";
import { createClient, createMockFetch, jsonResponse } from "./helpers.js";

describe("resource coverage smoke tests", () => {
  it("serviceAccounts list/create/delete", async () => {
    const { fetch, calls } = createMockFetch((url, init) => {
      if (init?.method === "POST") return jsonResponse(201, { id: "svc_1", name: "crm" });
      if (init?.method === "DELETE") return new Response(null, { status: 204 });
      return jsonResponse(200, { object: "list", data: [] });
    });
    const client = createClient(fetch, { workspace: "ws_1" });
    await client.serviceAccounts.list();
    await client.serviceAccounts.create({ name: "crm", role: "editor" });
    await client.serviceAccounts.delete("svc_1");
    expect(calls.map((c) => [c.init?.method ?? "GET", new URL(c.url).pathname])).toEqual([
      ["GET", "/v2/service_accounts"],
      ["POST", "/v2/service_accounts"],
      ["DELETE", "/v2/service_accounts/svc_1"],
    ]);
    expect(calls[0]?.init?.headers).toMatchObject({
      "AiQL-Workspace": "ws_1",
      Authorization: "Bearer aiql_sk_test",
    });
  });

  it("slices CRUD", async () => {
    const { fetch, calls } = createMockFetch((url, init) => {
      if (init?.method === "POST") return jsonResponse(201, { id: "slc_1" });
      if (init?.method === "PATCH") return jsonResponse(200, { id: "slc_1", name: "B" });
      if (init?.method === "DELETE") return new Response(null, { status: 204 });
      if (url.includes("/slc_1")) return jsonResponse(200, { id: "slc_1" });
      return jsonResponse(200, { object: "list", data: [] });
    });
    const client = createClient(fetch);
    await client.slices.list();
    await client.slices.create({ name: "A" });
    await client.slices.get("slc_1");
    await client.slices.update("slc_1", { name: "B", revision: 1 });
    await client.slices.delete("slc_1");
    expect(calls).toHaveLength(5);
  });

  it("skills list/create/import/get/update/delete", async () => {
    const { fetch, calls } = createMockFetch((url, init) => {
      if (url.endsWith("/import")) return jsonResponse(201, { id: "skl_1" });
      if (init?.method === "POST") return jsonResponse(201, { id: "skl_1" });
      if (init?.method === "PATCH") return jsonResponse(200, { id: "skl_1" });
      if (init?.method === "DELETE") return new Response(null, { status: 204 });
      if (url.includes("/skl_1")) return jsonResponse(200, { id: "skl_1" });
      return jsonResponse(200, { object: "list", data: [] });
    });
    const client = createClient(fetch);
    await client.skills.list();
    await client.skills.create({ name: "n", instructions: "do" });
    await client.skills.import("# Skill\n", { contentType: "text/markdown" });
    await client.skills.get("skl_1");
    await client.skills.update("skl_1", { revision: 1, name: "n2" });
    await client.skills.delete("skl_1");
    expect(calls.map((c) => new URL(c.url).pathname)).toEqual([
      "/v2/skills",
      "/v2/skills",
      "/v2/skills/import",
      "/v2/skills/skl_1",
      "/v2/skills/skl_1",
      "/v2/skills/skl_1",
    ]);
    expect(calls[2]?.init?.headers).toMatchObject({
      "Content-Type": "text/markdown",
    });
  });

  it("automations and runs", async () => {
    const { fetch, calls } = createMockFetch((url, init) => {
      if (url.endsWith("/answer")) return jsonResponse(200, { id: "run_1" });
      if (url.includes("/runs/") && init?.method === "DELETE") {
        return new Response(null, { status: 204 });
      }
      if (url.endsWith("/runs") && init?.method === "POST") {
        return jsonResponse(201, { id: "run_1" });
      }
      if (url.includes("/runs/")) return jsonResponse(200, { id: "run_1" });
      if (url.endsWith("/runs")) return jsonResponse(200, { object: "list", data: [] });
      if (init?.method === "POST") return jsonResponse(201, { id: "aut_1" });
      if (init?.method === "PATCH") return jsonResponse(200, { id: "aut_1" });
      if (init?.method === "DELETE") return new Response(null, { status: 204 });
      if (url.includes("/aut_1")) return jsonResponse(200, { id: "aut_1" });
      return jsonResponse(200, { object: "list", data: [] });
    });
    const client = createClient(fetch);
    await client.automations.list();
    await client.automations.create({ name: "a", instructions: "go" });
    await client.automations.get("aut_1");
    await client.automations.update("aut_1", { revision: 1 });
    await client.automations.runs.list("aut_1");
    await client.automations.runs.create("aut_1", { input: "x" });
    await client.automations.runs.get("aut_1", "run_1");
    await client.automations.runs.answer("aut_1", "run_1", { answers: [] });
    await client.automations.runs.delete("aut_1", "run_1");
    await client.automations.delete("aut_1");
    expect(calls.length).toBe(10);
  });

  it("webhooks endpoints, deliveries, replay, rollSecret, test", async () => {
    const { fetch, calls } = createMockFetch((url, init) => {
      if (url.endsWith("/roll_secret")) return jsonResponse(200, { secret: "new" });
      if (url.endsWith("/replay") || url.endsWith("/test")) {
        return jsonResponse(200, { ok: true });
      }
      if (url.includes("/deliveries/")) return jsonResponse(200, { id: "dlv_1" });
      if (url.endsWith("/deliveries")) return jsonResponse(200, { object: "list", data: [] });
      if (init?.method === "POST") return jsonResponse(201, { id: "whe_1" });
      if (init?.method === "PATCH") return jsonResponse(200, { id: "whe_1" });
      if (init?.method === "DELETE") return new Response(null, { status: 204 });
      if (url.includes("/whe_1")) return jsonResponse(200, { id: "whe_1" });
      return jsonResponse(200, { object: "list", data: [] });
    });
    const client = createClient(fetch);
    await client.webhooks.list();
    await client.webhooks.create({ url: "https://example.com/hook", events: ["*"] });
    await client.webhooks.get("whe_1");
    await client.webhooks.update("whe_1", { events: ["source.ready"] });
    await client.webhooks.deliveries.list("whe_1");
    await client.webhooks.deliveries.get("whe_1", "dlv_1");
    await client.webhooks.replay("whe_1", { delivery_id: "dlv_1" });
    await client.webhooks.rollSecret("whe_1");
    await client.webhooks.test("whe_1");
    await client.webhooks.delete("whe_1");
    expect(calls.length).toBe(10);
  });
});
