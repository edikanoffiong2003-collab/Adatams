import "dotenv/config";
import express from "express";
import cors from "cors";
import admin from "firebase-admin";
import {
  createFlutterwavePaymentLink,
  fetchFlutterwaveTransaction,
  fetchFlutterwaveTransactionByRef,
  verifyWebhookSignature
} from "./services/flutterwave.js";
import { sendAdminOrderWhatsApp } from "./services/termii.js";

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
      meta: { ...meta, orderId },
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

async function resolveOrderDocRef({ orderId, txRef }) {
  if (orderId) {
    const directRef = db.collection("orders").doc(orderId);
    const directSnap = await directRef.get();
    if (directSnap.exists) return directRef;
  }

  if (txRef) {
    const byTxRef = await db
      .collection("orders")
      .where("txRef", "==", txRef)
      .limit(1)
      .get();
    if (!byTxRef.empty) return byTxRef.docs[0].ref;
  }

  return null;
}

async function markOrderPaid({ orderId, txRef, transactionId, amountPaid }) {
  const orderRef = await resolveOrderDocRef({ orderId, txRef });
  if (!orderRef) {
    return { ok: false, status: 404, error: "Order not found" };
  }

  const txResult = await db.runTransaction(async (tx) => {
    const snap = await tx.get(orderRef);
    if (!snap.exists) {
      return { ok: false, status: 404, error: "Order not found" };
    }
    const order = snap.data();
    const resolvedOrderId = order.orderId || snap.id;
    const expectedTotal = Number(order.total || 0);

    if (Number(amountPaid) < expectedTotal) {
      return { ok: false, status: 400, error: "Paid amount is less than order total" };
    }
    if (order.txRef && txRef && order.txRef !== txRef) {
      return { ok: false, status: 400, error: "tx_ref mismatch" };
    }

    if (order.paymentStatus === "PAID") {
      return {
        ok: true,
        alreadyPaid: true,
        paymentStatus: "PAID",
        orderId: resolvedOrderId,
        readyAt: order.readyAt,
        order: { ...order, orderId: resolvedOrderId, paymentStatus: "PAID" }
      };
    }

    const now = Date.now();
    const readyAt = now + PREP_MINUTES * 60 * 1000;
    const updatedOrder = {
      ...order,
      orderId: resolvedOrderId,
      paymentStatus: "PAID",
      fulfillmentStatus: order.fulfillmentStatus || "PREPARING",
      transactionId: String(transactionId),
      paidAt: now,
      readyAt
    };

    tx.update(orderRef, {
      paymentStatus: "PAID",
      fulfillmentStatus: updatedOrder.fulfillmentStatus,
      transactionId: updatedOrder.transactionId,
      verifiedAt: admin.firestore.FieldValue.serverTimestamp(),
      paidAt: now,
      readyAt
    });

    return {
      ok: true,
      alreadyPaid: false,
      paymentStatus: "PAID",
      orderId: resolvedOrderId,
      readyAt,
      order: updatedOrder
    };
  });

  if (txResult.ok && !txResult.alreadyPaid && !txResult.order?.whatsappNotifiedAt) {
    sendAdminOrderWhatsApp(txResult.order)
      .then(() =>
        orderRef.set(
          {
            whatsappNotifiedAt: Date.now(),
            whatsappNotifyStatus: "SENT"
          },
          { merge: true }
        )
      )
      .catch((err) => {
        console.error("Termii WhatsApp alert failed:", err);
        orderRef.set({ whatsappNotifyStatus: "FAILED" }, { merge: true }).catch(() => {});
      });
  }

  return txResult;
}

function pickVerifiedTxData(payload) {
  if (Array.isArray(payload?.data)) {
    return (
      payload.data.find((entry) => entry?.status === "successful") ||
      payload.data[0] ||
      null
    );
  }
  return payload?.data || null;
}

app.post("/api/verify-order", async (req, res) => {
  try {
    const { orderId, txRef, transactionId } = req.body || {};
    if (!orderId && !txRef) {
      return res.status(400).json({ error: "orderId or txRef is required" });
    }

    let payload;
    if (transactionId) {
      payload = await fetchFlutterwaveTransaction(transactionId);
    } else {
      payload = await fetchFlutterwaveTransactionByRef(txRef);
    }

    const data = pickVerifiedTxData(payload);

    if (
      payload?.status !== "success" ||
      data?.status !== "successful" ||
      data?.currency !== "NGN" ||
      (txRef && data?.tx_ref && data.tx_ref !== txRef)
    ) {
      return res.status(400).json({ error: "Transaction not verified as successful" });
    }

    const resolvedOrderId = orderId || data?.meta?.orderId || "";
    const result = await markOrderPaid({
      orderId: resolvedOrderId,
      txRef: data.tx_ref,
      transactionId: data.id,
      amountPaid: data.amount
    });

    if (!result.ok) {
      console.warn("verify-order markOrderPaid failed:", result.error, {
        orderId: resolvedOrderId,
        txRef: data.tx_ref
      });
      return res.status(result.status).json({ error: result.error });
    }

    return res.json({
      verified: true,
      paymentStatus: result.paymentStatus,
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
      console.warn("Flutterwave webhook rejected: invalid signature");
      return res.status(401).json({ error: "Invalid webhook signature" });
    }

    const event = req.body || {};
    const eventData = event.data || {};
    if (event.event !== "charge.completed" || eventData.status !== "successful") {
      console.log("Webhook ignored:", event.event, eventData.status);
      return res.status(200).json({ ignored: true });
    }

    if (!eventData.id) {
      console.warn("Webhook missing transaction id:", eventData.tx_ref);
      return res.status(200).json({ ignored: true });
    }

    // Re-verify directly with Flutterwave before marking the order PAID
    const verifiedPayload = await fetchFlutterwaveTransaction(eventData.id);
    const verifiedData = pickVerifiedTxData(verifiedPayload);

    if (
      verifiedPayload?.status !== "success" ||
      verifiedData?.status !== "successful" ||
      verifiedData?.currency !== "NGN"
    ) {
      console.warn("Webhook re-verification not successful:", eventData.id, verifiedData?.status);
      return res.status(200).json({ ignored: true, reason: "unverified" });
    }

    const orderId = verifiedData.meta?.orderId || eventData.meta?.orderId || "";
    const txRef = verifiedData.tx_ref || eventData.tx_ref || "";
    if (!orderId && !txRef) {
      console.warn("Webhook missing orderId and txRef:", verifiedData.id);
      return res.status(200).json({ ignored: true });
    }

    const result = await markOrderPaid({
      orderId,
      txRef,
      transactionId: verifiedData.id,
      amountPaid: verifiedData.amount
    });

    if (!result.ok) {
      console.error("Webhook markOrderPaid failed:", result.error, { orderId, txRef });
      return res.status(result.status).json({ error: result.error });
    }

    console.log("Webhook marked order PAID:", result.orderId, {
      alreadyPaid: result.alreadyPaid,
      transactionId: verifiedData.id
    });
    return res.status(200).json({
      received: true,
      orderId: result.orderId,
      alreadyPaid: result.alreadyPaid
    });
  } catch (err) {
    console.error("webhook error:", err);
    return res.status(500).json({ error: "Webhook processing failed" });
  }
});

const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Adetams payment backend listening on ${port}`));
