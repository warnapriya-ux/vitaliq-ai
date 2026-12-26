import { secrets } from "base44:runtime";

const STRIPE_VERSION = "2025-10-29.clover";
const ZERO_DECIMAL = new Set(["jpy", "krw", "vnd", "clp", "isk", "bif", "xof", "xaf"]);

export function isZeroDecimal(currency) {
  return ZERO_DECIMAL.has(String(currency || "").toLowerCase());
}

export function toMinorUnits(amount, currency) {
  const value = Number(amount) || 0;
  return isZeroDecimal(currency) ? Math.round(value) : Math.round(value * 100);
}

function secretKey() {
  const key = secrets.get("STRIPE_SECRET_KEY");
  if (!key) throw new Error("Stripe is not configured for this app.");
  return key;
}

async function stripeFetch(path, { method = "POST", params, idempotencyKey } = {}) {
  const response = await fetch(`https://api.stripe.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Stripe-Version": STRIPE_VERSION,
      ...(params ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    ...(params ? { body: params.toString() } : {}),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error("stripe request failed", path, json?.error?.message);
    throw new Error(json?.error?.message || "The payment gateway rejected this request.");
  }
  return json;
}

export const stripeCreate = (path, params, idempotencyKey) => stripeFetch(path, { params, idempotencyKey });

export const stripeGet = (path) => stripeFetch(path, { method: "GET" });

const timingSafeEqual = (a, b) => {
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return mismatch === 0;
};

// Stripe signs `${timestamp}.${rawBody}` with the endpoint's signing secret.
export async function verifyStripeSignature(payload, header, secret) {
  if (!payload || !header || !secret) return false;
  const parsed = { timestamp: null, signatures: [] };
  header.split(",").forEach((part) => {
    const [key, value] = part.split("=");
    if (key === "t") parsed.timestamp = value;
    if (key === "v1" && value) parsed.signatures.push(value);
  });
  if (!parsed.timestamp || parsed.signatures.length === 0) return false;
  const age = Math.abs(Date.now() / 1000 - Number(parsed.timestamp));
  if (!Number.isFinite(age) || age > 300) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const digest = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${parsed.timestamp}.${payload}`),
  );
  const expected = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  return parsed.signatures.some((signature) => timingSafeEqual(signature, expected));
}