const TERMII_BASE_URL = (process.env.TERMII_BASE_URL || "https://api.ng.termii.com").replace(/\/+$/, "");
const TERMII_API_KEY = process.env.TERMII_API_KEY?.trim();
const TERMII_WHATSAPP_DEVICE_ID = process.env.TERMII_WHATSAPP_DEVICE_ID?.trim();
const TERMII_ORDER_TEMPLATE_ID = process.env.TERMII_ORDER_TEMPLATE_ID?.trim();

function normalizePhone(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0")) return "234" + digits.slice(1);
  return digits;
}

export async function sendAdminOrderWhatsApp(order) {
  if (!TERMII_API_KEY || !TERMII_WHATSAPP_DEVICE_ID || !TERMII_ORDER_TEMPLATE_ID) {
    console.warn("Termii WhatsApp env vars missing; skipping alert");
    return { skipped: true };
  }

  const recipients = (process.env.ADMIN_WHATSAPP_NUMBERS || "")
    .split(",")
    .map(normalizePhone)
    .filter(Boolean);

  if (!recipients.length) {
    console.warn("ADMIN_WHATSAPP_NUMBERS is empty; skipping alert");
    return { skipped: true };
  }

  const itemsSummary = Array.isArray(order.items) && order.items.length
    ? order.items.map((i) => `${i.qty}x ${i.name}`).join(", ")
    : "Order items";

  const fulfillmentLabel =
    order.fulfillment === "delivery"
      ? `Delivery (${order.customer?.address || "Address pending"})`
      : "Pickup at Alakahia";

  const results = [];
  for (const phoneNumber of recipients) {
    const res = await fetch(`${TERMII_BASE_URL}/api/send/template`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        api_key: TERMII_API_KEY,
        phone_number: phoneNumber,
        device_id: TERMII_WHATSAPP_DEVICE_ID,
        template_id: TERMII_ORDER_TEMPLATE_ID,
        data: {
          orderId: order.orderId,
          total: `NGN ${Number(order.total || 0).toLocaleString()}`,
          fulfillment: fulfillmentLabel,
          items: itemsSummary,
          customerName: order.customer?.name || "Customer"
        }
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data?.message || `Termii HTTP ${res.status}`);
    }
    results.push({ phoneNumber, messageId: data?.message_id || data?.message_id_str || null });
  }

  return { sent: true, results };
}
