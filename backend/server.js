import "dotenv/config";
import express from "express";
import cors from "cors";
import admin from "firebase-admin";
import {
  createFlutterwavePaymentLink,
  fetchFlutterwaveTransaction,
  verifyWebhookSignature
} from "./services/flutterwave.js";

function initFirebaseAdmin() {
  if (admin.apps.length) return;

  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (rawJson) {
    const serviceAccount = JSON.parse(rawJson);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
    return;
  }

  admin.initializeApp({
    credential: admin.credential.applicationDefault()
  });
}

initFirebaseAdmin();

const db = admin.firestore();
const app = express();
const PREP_MINUTES = 45;

const allowedOrigins = new Set([
  "https://adatams.store",
  "https://www.adatams.store",
  "https://edikanoffiong2003-collab.github.io",
  "http://127.0.0.1:5500",
  "http://localhost:5500"
]);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    }
  })
);

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true, service: "adatams-backend" });
});

app.post("/api/create-payment", async (req, res) => {
  try {
    const {
      orderId,
      txRef,
      amount,
      currency = "NGN",
      customer,
      meta = {},
      redirectUrl
    } = req.body || {};

    if (!orderId || !txRef || !amount || !customer?.email) {
      return res.status(400).json({ error: "Missing required payment fields" });
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: "Invalid payment amount" });
    }

    const payload = await createFlutterwavePaymentLink({
      orderId,
      txRef,
      amount: numericAmount,
      currency,
      customer,
      meta,
      redirectUrl: redirectUrl || "https://adatams.store/"
    });

    const checkoutUrl =
      payload?.data?.link ||
      payload?.data?.checkout_url ||
      payload?.link ||
      payload?.checkout_url;

    if (!checkoutUrl) {
      return res
        .status(502)
        .json({ error: "No checkout URL returned by Flutterwave" });
    }

    return res.json({ checkoutUrl });
  } catch (err) {
    console.error("create-payment error:", err);
    return res
      .status(500)
      .json({ error: err.message || "Failed to initialize payment" });
  }
});

async function markOrderPaid({ orderId, txRef, transactionId, amountPaid }) {
  const orderRef = db.collection("orders").doc(orderId);

  return db.runTransaction(async (tx) => {
    const snap = await tx.get(orderRef);
    if (!snap.exists) {
      return { ok: false, status: 404, error: "Order not found" };
    }
    const order = snap.data();
    const expectedTotal = Number(order.total || 0);

    if (Number(amountPaid) < expectedTotal) {
      return { ok: false, status: 400, error: "Paid amount is less than order total" };
    }
    if (order.txRef && txRef && order.txRef !== txRef) {
      return { ok: false, status: 400, error: "tx_ref mismatch" };
    }

    if (order.paymentStatus === "PAID") {
      return { ok: true, alreadyPaid: true, orderId, readyAt: order.readyAt };
    }

    const now = Date.now();
    const readyAt = now + PREP_MINUTES * 60 * 1000;

    tx.update(orderRef, {
      paymentStatus: "PAID",
      fulfillmentStatus: order.fulfillmentStatus || "PREPARING",
      transactionId: String(transactionId),
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      paidAt: now,
      readyAt
    });

    return { ok: true, alreadyPaid: false, orderId, readyAt };
  });
}

app.post("/api/verify-order", async (req, res) => {
  try {
    const { orderId, txRef, transactionId } = req.body || {};
    if (!orderId || !transactionId) {
      return res.status(400).json({ error: "orderId and transactionId are required" });
    }

    const payload = await fetchFlutterwaveTransaction(transactionId);
    const data = payload?.data;

    if (
      payload?.status !== "success" ||
      data?.status !== "successful" ||
      data?.currency !== "NGN" ||
      (txRef && data?.tx_ref !== txRef)
    ) {
      return res.status(400).json({ error: "Transaction not verified as successful" });
    }

    const result = await markOrderPaid({
      orderId,
      txRef: data.tx_ref,
      transactionId: data.id,
      amountPaid: data.amount
    });

    if (!result.ok) {
      return res.status(result.status).json({ error: result.error });
    }

    return res.json({
      verified: true,
      orderId: result.orderId,
      readyAt: result.readyAt
    });
  } catch (err) {
    console.error("verify-order error:", err);
    return res.status(500).json({ error: "Verification failed" });
  }
});

app.post("/api/webhooks/flutterwave", async (req, res) => {
  try {
    if (!verifyWebhookSignature(req)) {
      return res.status(401).json({ error: "Invalid webhook signature" });
    }

    const event = req.body || {};
    const data = event.data || {};
    if (event.event !== "charge.completed" || data.status !== "successful") {
      return res.status(200).json({ ignored: true });
    }

    const orderId = data.meta?.orderId || data.tx_ref;
    if (!orderId || !data.id) {
      return res.status(200).json({ ignored: true });
    }

    await markOrderPaid({
      orderId,
      txRef: data.tx_ref,
      transactionId: data.id,
      amountPaid: data.amount
    });

    return res.status(200).json({ received: true });
  } catch (err) {
    console.error("webhook error:", err);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Adetams payment backend listening on ${port}`));
