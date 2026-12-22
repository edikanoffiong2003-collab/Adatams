import crypto from "crypto";

const FLW_SECRET_KEY = process.env.FLW_SECRET_KEY?.trim();
const FLW_WEBHOOK_HASH = process.env.FLW_WEBHOOK_HASH?.trim();
const FLW_V3_BASE = "https://api.flutterwave.com/v3";

export async function createFlutterwavePaymentLink({
  orderId,
  txRef,
  amount,
  currency = "NGN",
  customer,
  meta = {},
  redirectUrl
}) {
  if (!FLW_SECRET_KEY) {
    throw new Error("Missing FLW_SECRET_KEY on server");
  }

  const res = await fetch(`${FLW_V3_BASE}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${FLW_SECRET_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      tx_ref: txRef,
      amount: Number(amount),
      currency,
      redirect_url: redirectUrl,
      payment_options: "card,banktransfer,ussd",
      customer: {
        email: customer?.email,
        name: customer?.name || "",
        phonenumber: customer?.phone_number || customer?.phone || ""
      },
      customizations: {
        title: "Adetams Pastries",
        description: `Order ${orderId}`
      },
      meta: {
        ...meta,
        orderId
      }
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.status !== "success" || !data?.data?.link) {
    throw new Error(data?.message || `Flutterwave HTTP ${res.status}`);
  }

  return data;
}

export async function fetchFlutterwaveTransaction(transactionId) {
  if (!FLW_SECRET_KEY) {
    throw new Error("Missing FLW_SECRET_KEY on server");
  }

  const res = await fetch(
    `${FLW_V3_BASE}/transactions/${encodeURIComponent(transactionId)}/verify`,
    {
      headers: {
        Authorization: `Bearer ${FLW_SECRET_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Flutterwave verify HTTP ${res.status}`);
  }

  return data;
}

export async function fetchFlutterwaveTransactionByRef(txRef) {
  if (!FLW_SECRET_KEY) {
    throw new Error("Missing FLW_SECRET_KEY on server");
  }

  const res = await fetch(
    `${FLW_V3_BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(txRef)}`,
    {
      headers: {
        Authorization: `Bearer ${FLW_SECRET_KEY}`,
        "Content-Type": "application/json"
      }
    }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Flutterwave verify_by_reference HTTP ${res.status}`);
  }

  return data;
}

export function verifyWebhookSignature(req) {
  if (!FLW_WEBHOOK_HASH) return false;
  const signature = req.headers["verif-hash"];
  if (!signature) return false;

  const a = Buffer.from(String(signature).trim());
  const b = Buffer.from(String(FLW_WEBHOOK_HASH).trim());
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
