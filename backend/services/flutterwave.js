import crypto from "crypto";

const FLW_CLIENT_ID = process.env.FLW_CLIENT_ID;
const FLW_CLIENT_SECRET = process.env.FLW_CLIENT_SECRET;
const FLW_WEBHOOK_HASH = process.env.FLW_WEBHOOK_HASH;

const FLW_TOKEN_URL =
  process.env.FLW_TOKEN_URL ||
  "https://idp.flutterwave.com/realms/flutterwave/protocol/openid-connect/token";
const FLW_API_BASE =
  process.env.FLW_API_BASE || "https://f4bapi.flutterwave.com";
const FLW_PAYMENT_LINK_PATH =
  process.env.FLW_PAYMENT_LINK_PATH || "/v4/payments";

let cachedToken = null;
let tokenExpiresAt = 0;

export async function getFlutterwaveAccessToken() {
  if (!FLW_CLIENT_ID || !FLW_CLIENT_SECRET) {
    throw new Error("Missing FLW_CLIENT_ID or FLW_CLIENT_SECRET on server");
  }

  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: FLW_CLIENT_ID,
    client_secret: FLW_CLIENT_SECRET,
  });

  const res = await fetch(FLW_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    throw new Error(
      `Flutterwave OAuth token HTTP ${res.status}${details ? `: ${details}` : ""}`
    );
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error("Flutterwave OAuth response missing access_token");
  }

  cachedToken = data.access_token;
  tokenExpiresAt = now + Number(data.expires_in || 600) * 1000;
  return cachedToken;
}

export async function createFlutterwavePaymentLink({
  orderId,
  txRef,
  amount,
  currency = "NGN",
  customer,
  meta = {},
  redirectUrl,
}) {
  const token = await getFlutterwaveAccessToken();
  const normalizedPath = FLW_PAYMENT_LINK_PATH.startsWith("/")
    ? FLW_PAYMENT_LINK_PATH
    : `/${FLW_PAYMENT_LINK_PATH}`;
  const url = `${FLW_API_BASE}${normalizedPath}`;

  const payload = {
    tx_ref: txRef,
    amount: Number(amount),
    currency,
    redirect_url: redirectUrl,
    customer: {
      email: customer?.email,
      name: customer?.name || "",
      phone_number: customer?.phone_number || customer?.phone || "",
    },
    customizations: {
      title: "Adetams Pastries",
      description: `Order ${orderId}`,
    },
    meta: {
      ...meta,
      orderId,
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const rawText = await res.text().catch(() => "");
  let data = {};
  try {
    data = rawText ? JSON.parse(rawText) : {};
  } catch {
    data = { raw: rawText };
  }

  if (!res.ok) {
    throw new Error(
      `Flutterwave create payment HTTP ${res.status}: ${data?.message || rawText || "Unknown error"}`
    );
  }

  return data;
}

export function verifyWebhookSignature(req) {
  if (!FLW_WEBHOOK_HASH) return false;

  const rawBody = req.rawBody;
  if (!rawBody) return false;

  const signature =
    req.headers["flutterwave-signature"] ||
    req.headers["veriff-hash"] ||
    req.headers["verif-hash"];
  if (!signature) return false;

  const expectedBase64 = crypto
    .createHmac("sha256", FLW_WEBHOOK_HASH)
    .update(rawBody)
    .digest("base64");

  const a = Buffer.from(String(signature).trim());
  const b = Buffer.from(expectedBase64);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function fetchFlutterwaveTransaction(transactionId) {
  const token = await getFlutterwaveAccessToken();
  const url = `${FLW_API_BASE}/v4/transactions/${encodeURIComponent(transactionId)}`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!res.ok) {
    const details = await res.text().catch(() => "");
    throw new Error(
      `Flutterwave verify HTTP ${res.status}${details ? `: ${details}` : ""}`
    );
  }

  return res.json();
}
