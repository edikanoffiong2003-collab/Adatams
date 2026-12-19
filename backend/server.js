import "dotenv/config";
import express from "express";
import cors from "cors";
import admin from "firebase-admin";
import {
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

app.use(
  cors({
    origin: [
      "https://edikanoffiong2003-collab.github.io",
      "http://127.0.0.1:5500",
      "http://localhost:5500"
    ]
  })
);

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
