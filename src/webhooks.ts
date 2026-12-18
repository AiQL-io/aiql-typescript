import { createHmac, timingSafeEqual } from "node:crypto";
import { WebhookSignatureError } from "./errors.js";

export type VerifyWebhookSignatureOptions = {
  payload: string | Buffer | Uint8Array;
  header: string | null | undefined;
  secret: string;
  toleranceSeconds?: number;
  now?: number | Date;
};

export type WebhookEvent = {
  id?: string;
  type?: string;
  created_at?: string;
  data?: unknown;
  [key: string]: unknown;
};

function toBuffer(payload: string | Buffer | Uint8Array): Buffer {
  if (typeof payload === "string") return Buffer.from(payload, "utf8");
  if (Buffer.isBuffer(payload)) return payload;
  return Buffer.from(payload);
}

function parseSignatureHeader(header: string): { timestamp: number; signatures: string[] } {
  const parts = header.split(",").map((part) => part.trim()).filter(Boolean);
  let timestamp: number | null = null;
  const signatures: string[] = [];

  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) continue;
    const key = part.slice(0, eq);
    const value = part.slice(eq + 1);
    if (key === "t") {
      const parsed = Number(value);
      if (!Number.isFinite(parsed)) {
        throw new WebhookSignatureError("Malformed AiQL-Signature header: invalid timestamp");
      }
      timestamp = parsed;
    } else if (key === "v1") {
      if (value) signatures.push(value);
    }
  }

  if (timestamp == null) {
    throw new WebhookSignatureError("Malformed AiQL-Signature header: missing timestamp");
  }
  if (signatures.length === 0) {
    throw new WebhookSignatureError("Malformed AiQL-Signature header: missing v1 signature");
  }

  return { timestamp, signatures };
}

function safeEqualHex(a: string, b: string): boolean {
  try {
    const left = Buffer.from(a, "hex");
    const right = Buffer.from(b, "hex");
    if (left.length === 0 || right.length === 0 || left.length !== right.length) {
      return false;
    }
    return timingSafeEqual(left, right);
  } catch {
    return false;
  }
}

export function verifyWebhookSignature(options: VerifyWebhookSignatureOptions): {
  timestamp: number;
} {
  const {
    payload,
    header,
    secret,
    toleranceSeconds = 300,
    now = Date.now(),
  } = options;

  if (!header) {
    throw new WebhookSignatureError("Missing AiQL-Signature header");
  }

  const { timestamp, signatures } = parseSignatureHeader(header);
  const nowMs = typeof now === "number" ? now : now.getTime();
  const ageSeconds = Math.abs(nowMs / 1000 - timestamp);
  if (ageSeconds > toleranceSeconds) {
    throw new WebhookSignatureError(
      `Webhook timestamp outside tolerance (${toleranceSeconds}s)`,
    );
  }

  const body = toBuffer(payload);
  const signedPayload = Buffer.concat([
    Buffer.from(String(timestamp), "utf8"),
    Buffer.from(".", "utf8"),
    body,
  ]);
  const expected = createHmac("sha256", secret).update(signedPayload).digest("hex");

  const matched = signatures.some((signature) => safeEqualHex(signature, expected));
  if (!matched) {
    throw new WebhookSignatureError("No matching webhook signature");
  }

  return { timestamp };
}

export function constructWebhookEvent(
  payload: string | Buffer | Uint8Array,
  header: string | null | undefined,
  secret: string,
  options: Omit<VerifyWebhookSignatureOptions, "payload" | "header" | "secret"> = {},
): WebhookEvent {
  verifyWebhookSignature({ payload, header, secret, ...options });
  const text =
    typeof payload === "string"
      ? payload
      : Buffer.isBuffer(payload)
        ? payload.toString("utf8")
        : Buffer.from(payload).toString("utf8");

  try {
    return JSON.parse(text) as WebhookEvent;
  } catch {
    throw new WebhookSignatureError("Webhook payload is not valid JSON");
  }
}
