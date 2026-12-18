import crypto from "crypto";

const FLW_SECRET_KEY = process.env.FLW_SECRET_KEY;
const FLW_WEBHOOK_HASH = process.env.FLW_WEBHOOK_HASH;

export function verifyWebhookSignature(req) {
  if (!FLW_WEBHOOK_HASH) return false;
  const signature = req.headers["veriff-hash"] || req.headers["verif-hash"];
  if (!signature) return false;

  const a = Buffer.from(String(signature));
  const b = Buffer.from(String(FLW_WEBHOOK_HASH));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function fetchFlutterwaveTransaction(transactionId) {
  if (!FLW_SECRET_KEY) {
    throw new Error("Missing FLW_SECRET_KEY on server");
  }
  const url = `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(transactionId)}/verify`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${FLW_SECRET_KEY}`,
      "Content-Type": "application/json"
    }
  });
  if (!res.ok) {
    throw new Error(`Flutterwave verify HTTP ${res.status}`);
  }
  return res.json();
}
