import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  constructWebhookEvent,
  verifyWebhookSignature,
  WebhookSignatureError,
} from "../src/index.js";
import * as webhooks from "../src/webhooks.js";

function sign(secret: string, timestamp: number, body: string): string {
  return createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
}

describe("webhook signature verification", () => {
  const secret = "whsec_test";
  const body = JSON.stringify({ id: "evt_1", type: "source.ready", data: {} });
  const now = 1_700_000_000_000;
  const timestamp = Math.floor(now / 1000);

  it("accepts a valid single v1 signature", () => {
    const header = `t=${timestamp},v1=${sign(secret, timestamp, body)}`;
    expect(
      verifyWebhookSignature({
        payload: body,
        header,
        secret,
        now,
      }),
    ).toEqual({ timestamp });
  });

  it("accepts multiple v1 signatures during secret roll", () => {
    const oldSig = sign("old_secret", timestamp, body);
    const newSig = sign(secret, timestamp, body);
    const header = `t=${timestamp},v1=${oldSig},v1=${newSig}`;
    expect(
      verifyWebhookSignature({
        payload: body,
        header,
        secret,
        now,
      }).timestamp,
    ).toBe(timestamp);
  });

  it("rejects expired timestamps", () => {
    const header = `t=${timestamp - 301},v1=${sign(secret, timestamp - 301, body)}`;
    expect(() =>
      verifyWebhookSignature({
        payload: body,
        header,
        secret,
        now,
        toleranceSeconds: 300,
      }),
    ).toThrow(WebhookSignatureError);
  });

  it("rejects an invalid signature", () => {
    const header = `t=${timestamp},v1=${"0".repeat(64)}`;
    expect(() =>
      verifyWebhookSignature({
        payload: body,
        header,
        secret,
        now,
      }),
    ).toThrow(WebhookSignatureError);
  });

  it("rejects a tampered body", () => {
    const header = `t=${timestamp},v1=${sign(secret, timestamp, body)}`;
    expect(() =>
      verifyWebhookSignature({
        payload: body.replace("evt_1", "evt_2"),
        header,
        secret,
        now,
      }),
    ).toThrow(WebhookSignatureError);
  });

  it("rejects a malformed header", () => {
    expect(() =>
      verifyWebhookSignature({
        payload: body,
        header: "not-a-header",
        secret,
        now,
      }),
    ).toThrow(WebhookSignatureError);
  });

  it("constructWebhookEvent returns the parsed payload", () => {
    const header = `t=${timestamp},v1=${sign(secret, timestamp, body)}`;
    const event = constructWebhookEvent(body, header, secret, { now });
    expect(event).toMatchObject({ id: "evt_1", type: "source.ready" });
  });

  it("is exported from the webhooks namespace", () => {
    expect(webhooks.verifyWebhookSignature).toBeTypeOf("function");
    expect(webhooks.constructWebhookEvent).toBeTypeOf("function");
  });
});
