/* Firebase is optional: if it fails to load, the menu, cart and payment still work. */
let saveReviewToCloud = async () => { throw new Error("Reviews are offline"); };
let watchReviews = () => {};
let saveOrderToCloud = async () => {};
let watchOrderStatus = () => () => {};
try {
  const fbReviews = await import("./firebase-reviews.js");
  saveReviewToCloud = fbReviews.saveReviewToCloud;
  watchReviews = fbReviews.watchReviews;
} catch (e) {
  console.warn("Firebase reviews not loaded:", e);
}
try {
  const fbOrders = await import("./firebase-orders.js");
  saveOrderToCloud = fbOrders.saveOrderToCloud;
  watchOrderStatus = fbOrders.watchOrderStatus;
} catch (e) {
  console.warn("Firebase orders not loaded, live tracking is off:", e);
}

const WA_NUMBER = "2349114662901";
const FLW_PUBLIC_KEY = "FLWPUBK-5b91a9f1667edec175b70558531afd65-X";
const DELIVERY_FEE = 1500;
const PREP_MINUTES = 45;
const SHAWARMA_START_HOUR = 15; // 3:00 PM
const ENFORCE_SHAWARMA_HOURS = true;
const SPOTLIGHT_INTERVAL_SECONDS = 45;

const MENU = [
  {
    id: "zobo",
    cat: "Beverages",
    name: "Zobo Drink 500ml",
    img: "/img/can-zobo.webp",
    kind: "cut",
    tag: "BESTSELLER",
    price: 2000,
    status: "available",
    desc: "Hibiscus, pineapple and ginger. 100% natural, served chilled. 500ml."
  },
  {

   id: "zobo  Spout pouch",
    cat: "Beverages",
    name: "Zobo spout pouch",
    img: "/img/pouch zobo.png",
    kind: "cut",
    tag: "",
    price: 1000,
    status: "available",
    desc: "Hibiscus, pineapple and ginger. 100% natural, served chilled."
  },
  
  {
    id: "zobo750",
    cat: "Beverages",
    name: "Zobo Drink 750ml",
    img: "/img/can-zobo.webp",
    kind: "cut",
    tag: "",
    price: 3000,
    status: "available",
    desc: "Hibiscus, pineapple and ginger. 100% natural, served chilled. Big 750ml."
  },
  
  {
    id: "tigernut",
    cat: "Beverages",
    name: "Tigernut Drink 500ml",
    img: "/img/can-tigernut.webp",
    kind: "cut",
    tag: "POPULAR",
    price: 2500,
    status: "available",
    desc: "Tigernut, ginger, coconut and dates. Shake well before drinking."
  },
  {
    id: "tigernut750",
    cat: "Beverages",
    name: "Tigernut Drink 750ml",
    img: "/img/can-tigernut.webp",
    kind: "cut",
    tag: "",
    price: 3000,
    status: "available",
    desc: "Tigernut, ginger, coconut and dates. Shake well before drinking. Big 750ml."
  },
   
  {
    id: "tigernut spout pouch",
    cat: "Beverages",
    name: "Tigernut Drink spout pouch",
    img: "/img/pouch tightnut.png",
    kind: "cut",
    tag: "",
    price: 1500,
    status: "available",
    desc: "Tigernut, ginger, coconut and dates. Shake well before drinking. Big 750ml."
  },
  
  {
    id: "smoothie",
    cat: "Beverages",
    name: "Smoothie 500ml",
    img: "/img/smoothie.webp",
    kind: "cut",
    tag: "NEW",
    price: 2000,
    status: "available",
    desc: "Fresh fruit smoothie, blended to order. 500ml cup."
  },
  {
    id: "smoothie750",
    cat: "Beverages",
    name: "Smoothie 750ml",
    img: "/img/smoothie.webp",
    kind: "cut",
    tag: "",
    price: 2000,
    status: "available",
    desc: "Fresh fruit smoothie, blended to order. Big 750ml cup."
  },
  {
    id: "parfait",
    cat: "Parfait",
    name: "Fruit Parfait",
    img: "/img/parfait.webp",
    kind: "cut",
    tag: "NEW",
    price: 3500,
    status: "available",
    desc: "Creamy yoghurt layered with strawberries, blueberries and crunchy granola."
  },
  {
    id: "hotdog",
    cat: "Korean Hotdog",
    name: "Korean Hotdog",
    img: "/img/dish-hotdog.webp",
    kind: "round",
    tag: "POPULAR",
    price: 700,
    status: "available",
    desc: "Crispy golden coating, stretchy melted cheese, ketchup and mustard."
  },
  
     {
    id: "stir-fry-spaghetti-noodles",
    cat: "Savory Meals",
    name: "Stir-Fry Spaghetti and Noodles",
    img: "/img/stir-fry.jpg",
    kind: "round",
    tag: "",
    price: 2000,
    status: "available",
    desc: "Savory stir-fry spaghetti and noodles tossed with peas, carrots, and seasoned proteins."
  },

  
  {
    id: "shawarma",
    cat: "Savory Meals",
    name: "Beef Shawarma",
    img: "/img/dish-wrap.webp",
    kind: "round",
    tag: "BESTSELLER",
    price: 3000,
    status: "available",
    availableFromHour: SHAWARMA_START_HOUR,
    desc: "Toasted wrap loaded with sausage, creamy sauce, cabbage and carrot. Served from 3:00 PM."
  },
  {
    id: "fries",
    cat: "Small Bites",
    name: "Golden Fries",
    img: "/img/dish-fries.webp",
    kind: "cut",
    tag: "",
    price: 1200,
    status: "available",
    desc: "Hot, golden and crispy. Perfect with any drink."
  }
];

/* Items orderable by tapping prices on the swipe-menu pictures. They are hidden from the grid.
   [id, name, price, thumbnail, shawarma-hours?]  Edit prices here to match the price lists. */
const FLYER_ITEMS = [
  /* Noodles menu */
  ["nd-plain", "Plain Noodles", 1800, "noodles-thumb"],
  ["nd-egg", "Egg Noodles", 2000, "noodles-thumb"],
  ["nd-stirfry", "Stir Fry Noodles", 3000, "noodles-thumb"],
  ["nd-suya", "Suya Noodles", 3000, "noodles-thumb"],
  ["nd-chicken", "Chicken Noodles", 3500, "noodles-thumb"],
  ["nd-beef", "Beef Noodles", 3500, "noodles-thumb"],
  ["nd-sausage", "Sausage Noodles", 3500, "noodles-thumb"],
  ["nd-chickegg", "Chicken & Egg Noodles", 4000, "noodles-thumb"],
  ["nd-beefegg", "Beef & Egg Noodles", 4000, "noodles-thumb"],
  ["nd-mixed", "Mixed Protein Noodles (Chicken, Beef & Egg)", 5000, "noodles-thumb"],
  ["nd-stirfried", "Stir-Fried Noodles (special)", 3100, "noodles-thumb"],
  ["nd-loaded", "Loaded Noodles (from)", 3500, "noodles-thumb"],
  ["ad-egg", "Extra Egg", 350, "noodles-thumb"],
  ["ad-chicken", "Extra Chicken", 1000, "noodles-thumb"],
  ["ad-beef", "Extra Beef", 700, "noodles-thumb"],
  ["ad-veg", "Extra Veggies", 500, "noodles-thumb"],
  /* Drinks and juices (500ml / 750ml) */
  ["tnbanana", "Tigernut with Banana 500ml", 2500, "can-tigernut"],
  ["tnbanana750", "Tigernut with Banana 750ml", 3000, "can-tigernut"],
  ["detox", "Detox Drink 500ml", 2500, "cup-green"],
  ["detox750", "Detox Drink 750ml", 3000, "cup-green"],
  ["beetroot", "Beetroot Drink 500ml", 2500, "cup-berry"],
  ["beetroot750", "Beetroot Drink 750ml", 3000, "cup-berry"],
  ["pineapple", "Pineapple Juice 500ml", 2500, "cup-orange"],
  ["pineapple750", "Pineapple Juice 750ml", 3000, "cup-orange"],
  ["watermelon", "Watermelon Juice 500ml", 2500, "cup-red"],
  ["watermelon750", "Watermelon Juice 750ml", 3000, "cup-red"],
  ["glowup", "Glow Up Juice 500ml", 2500, "cup-berry"],
  ["glowup750", "Glow Up Juice 750ml", 3000, "cup-berry"],
  ["fruitmix", "Fruit Mix Juice 500ml", 2500, "cup-orange"],
  ["fruitmix750", "Fruit Mix Juice 750ml", 3000, "cup-orange"],
  /* Food menu */
  ["indomie", "Noodles (Indomie)", 1500, "noodles-thumb"],
  ["toast", "Toast Bread", 1500, "toast-thumb"],
  ["chips", "Chips", 1500, "dish-fries"],
  /* Shawarma menu (served from 3:00 PM) */
  ["shawarma-sausage", "Extra Sausage (shawarma)", 300, "dish-wrap", true],
  ["shawarma-beef", "Extra Beef (shawarma)", 500, "dish-wrap", true],
  ["combo-zobo", "Shawarma + Zobo", 3800, "dish-wrap", true],
  ["combo-tigernut", "Shawarma + Tigernut", 5000, "dish-wrap", true],
  ["combo-smoothie", "Shawarma + Smoothie", 5000, "dish-wrap", true],
  ["combo-juice", "Shawarma + Fruit Juice", 4900, "dish-wrap", true]
];
FLYER_ITEMS.forEach(([id, name, price, thumb, shawarmaHours]) => {
  const item = {
    id,
    cat: "Price list",
    name,
    img: "/img/" + thumb + ".webp",
    kind: "cut",
    tag: "",
    price,
    status: "available",
    hidden: true,
    desc: ""
  };
  if (shawarmaHours) item.availableFromHour = SHAWARMA_START_HOUR;
  MENU.push(item);
});

const CATS = ["All", "Beverages", "Parfait", "Korean Hotdog", "Savory Meals", "Small Bites"];
const CAT_IMG = {
  Beverages: "/img/can-zobo.webp",
  Parfait: "/img/parfait.webp",
  "Korean Hotdog": "/img/dish-hotdog.webp",
  "Savory Meals": "/img/stir-fry.jpg",
  "Small Bites": "/img/dish-fries.webp"
};
const CAT_CUT = { Beverages: 1, Parfait: 1, "Small Bites": 1 };

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const naira = (n) => "₦" + Number(n || 0).toLocaleString("en-NG");
const byId = (id) => MENU.find((m) => m.id === id);
let cart = {};
window.ADETAMS = { menu: MENU, naira, cart: () => cart };

try {
  cart = JSON.parse(localStorage.getItem("adetams-cart") || "{}") || {};
} catch (e) {
  cart = {};
}

let fulfillment = "pickup"; // "pickup" | "delivery"
let activeCat = "All";

/* ---------- multi-order tracking state ---------- */
const TRACKED_ORDERS_KEY = "adetams-tracked-orders";
const MAX_TRACKED_ORDERS = 20;

let trackedOrders = [];
try {
  const parsed = JSON.parse(localStorage.getItem(TRACKED_ORDERS_KEY) || "[]");
  if (Array.isArray(parsed)) trackedOrders = parsed;
} catch (e) {
  trackedOrders = [];
}

// Backwards-compatible migration from single-order storage
try {
  const legacyOrder = JSON.parse(localStorage.getItem("adetams-active-order") || "null");
  if (legacyOrder?.orderId && !trackedOrders.some((o) => o.orderId === legacyOrder.orderId)) {
    trackedOrders.unshift(legacyOrder);
  }
} catch (e) {}

trackedOrders = trackedOrders
  .filter((o) => o && o.orderId)
  .slice(0, MAX_TRACKED_ORDERS);

let selectedOrderId = trackedOrders[0]?.orderId || null;
const orderListeners = new Map();

function saveTrackedOrders() {
  try {
    trackedOrders = trackedOrders.slice(0, MAX_TRACKED_ORDERS);
    localStorage.setItem(TRACKED_ORDERS_KEY, JSON.stringify(trackedOrders));
    if (trackedOrders[0]) {
      localStorage.setItem("adetams-active-order", JSON.stringify(trackedOrders[0]));
    }
  } catch (e) {}
}

function getSelectedOrder() {
  if (!trackedOrders.length) return null;
  const found = trackedOrders.find((o) => o.orderId === selectedOrderId);
  if (found) return found;
  selectedOrderId = trackedOrders[0].orderId;
  return trackedOrders[0];
}

function attachOrderListener(orderId) {
  if (!orderId || orderListeners.has(orderId)) return;

  const unsub = watchOrderStatus(orderId, (cloudOrder) => {
    if (!cloudOrder) return;
    trackedOrders = trackedOrders.map((o) =>
      o.orderId === orderId ? { ...o, ...cloudOrder, orderId } : o
    );
    saveTrackedOrders();
    if ($("#trackerModal")?.style.display === "flex") {
      renderTrackerContent();
    }
  });

  if (typeof unsub === "function") {
    orderListeners.set(orderId, unsub);
  }
}

function syncAllTrackedListeners() {
  const activeIds = new Set(trackedOrders.map((o) => o.orderId));
  for (const [id, unsub] of orderListeners.entries()) {
    if (!activeIds.has(id)) {
      try { unsub(); } catch (e) {}
      orderListeners.delete(id);
    }
  }
  trackedOrders.forEach((o) => attachOrderListener(o.orderId));
}

function removeTrackedOrder(orderId) {
  const unsub = orderListeners.get(orderId);
  if (typeof unsub === "function") {
    try { unsub(); } catch (e) {}
    orderListeners.delete(orderId);
  }
  trackedOrders = trackedOrders.filter((o) => o.orderId !== orderId);
  if (selectedOrderId === orderId) {
    selectedOrderId = trackedOrders[0]?.orderId || null;
  }
  saveTrackedOrders();
  updateTrackerNavVisibility();
  renderTrackerContent();
}

function clearCompletedTrackedOrders() {
  const remaining = trackedOrders.filter((o) => o.fulfillmentStatus !== "COMPLETED");
  const removedIds = trackedOrders
    .filter((o) => o.fulfillmentStatus === "COMPLETED")
    .map((o) => o.orderId);
  removedIds.forEach((id) => {
    const unsub = orderListeners.get(id);
    if (typeof unsub === "function") {
      try { unsub(); } catch (e) {}
      orderListeners.delete(id);
    }
  });
  trackedOrders = remaining;
  if (!trackedOrders.some((o) => o.orderId === selectedOrderId)) {
    selectedOrderId = trackedOrders[0]?.orderId || null;
  }
  saveTrackedOrders();
  updateTrackerNavVisibility();
  renderTrackerContent();
}

const saveCart = () => {
  try {
    localStorage.setItem("adetams-cart", JSON.stringify(cart));
  } catch (e) {}
};

function isItemTimeBlocked(item) {
  if (!ENFORCE_SHAWARMA_HOURS) return false;
  if (typeof item.availableFromHour === "number") {
    const nowHour = new Date().getHours();
    return nowHour < item.availableFromHour;
  }
  return false;
}

function formatTimeWindowLabel(hour) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${suffix}`;
}

/* ---------- category row ---------- */
function renderCats() {
  const catRow = $("#catRow");
  if (!catRow) return;
  catRow.innerHTML = CATS.map((c) => {
    const icon = c === "All"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="#33110E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>'
      : `<img src="${CAT_IMG[c]}" alt="" class="${CAT_CUT[c] ? "cut" : ""}" width="62" height="62" loading="lazy">`;
    return `<button class="cat" data-cat="${c}" aria-pressed="${c === activeCat}"><span class="ic">${icon}</span>${c}</button>`;
  }).join("");
}

/* ---------- menu ---------- */
function renderMenu() {
  const grid = $("#grid");
  if (!grid) return;
  const list = MENU.filter((m) => !m.hidden && (activeCat === "All" || m.cat === activeCat));
  grid.innerHTML = list.map((m) => {
    const soon = m.status === "soon";
    const timeBlocked = !soon && isItemTimeBlocked(m);
    const disabled = soon || timeBlocked;

    const tag = soon
      ? '<span class="tag off">NOT AVAILABLE</span>'
      : timeBlocked
        ? `<span class="tag off">FROM ${formatTimeWindowLabel(m.availableFromHour)}</span>`
        : m.tag
          ? `<span class="tag ${m.tag === "BESTSELLER" ? "" : "pop"}">${m.tag}</span>`
          : "";

    const pic = soon
      ? `<div class="pic soon"><span>Photo coming soon</span>${tag}</div>`
      : `<div class="pic"><img src="${m.img}" alt="${m.name}" class="${m.kind === "round" ? "round" : ""}" loading="lazy">${tag}</div>`;

    const priceHtml = typeof m.price === "number"
      ? `<span class="price">${naira(m.price)}</span>`
      : '<span class="price ask">Ask for price</span>';

    const inCart = cart[m.id] > 0;
    const btnLabel = soon
      ? "Unavailable"
      : timeBlocked
        ? `Opens ${formatTimeWindowLabel(m.availableFromHour)}`
        : inCart
          ? `Added (${cart[m.id]})`
          : '<span class="plus">+</span>Add';

    return `<article class="card">${pic}<div class="body"><span class="cat-name">${m.cat}</span><h3>${m.name}</h3><p>${m.desc}</p>
      <div class="buy">${priceHtml}<button class="add ${inCart ? "in" : ""}" data-add="${m.id}" ${disabled ? "disabled" : ""}>${btnLabel}</button></div></div></article>`;
  }).join("");
}

/* ---------- fulfillment & totals ---------- */
function getCartIds() {
  return Object.keys(cart).filter((id) => cart[id] > 0 && byId(id) && !isItemTimeBlocked(byId(id)));
}

function getSubtotal(ids) {
  return ids.reduce((sum, id) => {
    const item = byId(id);
    return sum + (typeof item.price === "number" ? item.price * cart[id] : 0);
  }, 0);
}

function getDeliveryFee(ids) {
  if (!ids.length) return 0;
  return fulfillment === "delivery" ? DELIVERY_FEE : 0;
}

function setFulfillment(mode) {
  fulfillment = mode === "delivery" ? "delivery" : "pickup";
  $$("[data-fulfillment]").forEach((btn) => {
    const active = btn.dataset.fulfillment === fulfillment;
    btn.classList.toggle("active", active);
    btn.style.background = active ? "var(--choc, #33110E)" : "transparent";
    btn.style.color = active ? "#FFD982" : "var(--choc, #33110E)";
  });
  const delFields = $("#deliveryFields");
  if (delFields) {
    delFields.style.display = fulfillment === "delivery" ? "block" : "none";
  }
  renderCart();
}

/* ---------- cart ---------- */
const count = () => getCartIds().reduce((a, id) => a + cart[id], 0);

function renderCart() {
  const ids = getCartIds();
  $("#dList").innerHTML = ids.length
    ? ids.map((id) => {
        const m = byId(id);
        const lineTotal = typeof m.price === "number" ? naira(m.price * cart[id]) : "Price on order";
        return `<div class="line"><img src="${m.img || "img/tn-2.webp"}" alt=""><div><b>${m.name}</b><small>${typeof m.price === "number" ? naira(m.price) + " each · " + lineTotal : "Price on order"}</small></div><div class="qty"><button data-q="-1" data-id="${id}" aria-label="Less ${m.name}">&minus;</button><span>${cart[id]}</span><button data-q="1" data-id="${id}" aria-label="More ${m.name}">+</button></div></div>`;
      }).join("")
    : '<div class="empty"><b>Your order is empty.</b><br>Pick something from the menu and tap Add.</div>';

  $$(".cart-count").forEach((e) => {
    e.textContent = count();
  });

  const subtotal = getSubtotal(ids);
  const delFee = getDeliveryFee(ids);
  const grandTotal = subtotal + delFee;
  const allPriced = ids.every((id) => typeof byId(id).price === "number");

  if ($("#dSub")) $("#dSub").textContent = naira(subtotal);
  if ($("#dDelFee")) $("#dDelFee").textContent = naira(delFee);
  $("#dTotal").textContent = ids.length && allPriced ? naira(grandTotal) : ids.length ? "Confirm price" : "₦0";

  window.dispatchEvent(new CustomEvent("adetams:cart"));

  const payBtn = $("#payFlw");
  if (payBtn) {
    payBtn.disabled = !(ids.length && allPriced && grandTotal > 0);
    payBtn.textContent = ids.length && allPriced && grandTotal > 0
      ? `Pay ${naira(grandTotal)} with Flutterwave`
      : "Pay Now with Flutterwave";
  }
}

function getCustomerForm() {
  return {
    name: ($("#cName")?.value || "").trim(),
    phone: ($("#cPhone")?.value || "").trim(),
    email: ($("#cEmail")?.value || "").trim(),
    address: ($("#cAddress")?.value || "").trim(),
    note: ($("#cNote")?.value || "").trim()
  };
}

/* ---------- flutterwave checkout & order tracking ---------- */
function validateCheckout(ids, grandTotal) {
  if (!ids.length) {
    toast("Your order is empty");
    return false;
  }
  const allPriced = ids.every((id) => typeof byId(id).price === "number");
  if (!allPriced || grandTotal <= 0) {
    toast("Please select priced menu items");
    return false;
  }
  const cust = getCustomerForm();
  if (!cust.name) {
    toast("Please enter your name");
    $("#cName")?.focus();
    return false;
  }
  if (!cust.phone) {
    toast("Please enter your phone number");
    $("#cPhone")?.focus();
    return false;
  }
  if (!cust.email || !cust.email.includes("@")) {
    toast("Please enter a valid email for Flutterwave");
    $("#cEmail")?.focus();
    return false;
  }
  if (fulfillment === "delivery" && !cust.address) {
    toast("Please enter your delivery address & landmark");
    $("#cAddress")?.focus();
    return false;
  }
  return true;
}

function updateTrackerNavVisibility() {
  const btn = $("#navTrackBtn");
  if (!btn) return;
  const n = trackedOrders.length;
  btn.style.display = n > 0 ? "inline-flex" : "none";
  if (n > 0) {
    btn.textContent = n > 1 ? `Track (${n})` : "Track Order";
  }
}

function ensureTrackerSwitcherEl() {
  const activeBox = $("#trkActiveBox");
  if (!activeBox || !activeBox.parentNode) return null;
  let switcher = $("#trkOrderSwitcher");
  if (!switcher) {
    switcher = document.createElement("div");
    switcher.id = "trkOrderSwitcher";
    switcher.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px;align-items:center;";
    activeBox.parentNode.insertBefore(switcher, activeBox);
  }
  return switcher;
}

function getOrderStatusLabel(order) {
  if (!order) return "";
  if (order.fulfillmentStatus === "COMPLETED") return "Completed";
  if (order.fulfillmentStatus === "DISPATCHED") return "Rider on the way";
  if (order.fulfillmentStatus === "READY") {
    return order.fulfillment === "delivery" ? "Ready for dispatch" : "Ready for pickup";
  }
  return "Preparing";
}

function renderOrderSwitcher() {
  const switcher = ensureTrackerSwitcherEl();
  if (!switcher) return;
  if (trackedOrders.length <= 1) {
    switcher.innerHTML = "";
    switcher.style.display = "none";
    return;
  }
  switcher.style.display = "flex";
  const hasCompleted = trackedOrders.some((o) => o.fulfillmentStatus === "COMPLETED");
  const tabsHtml = trackedOrders.map((o) => {
    const isSelected = o.orderId === selectedOrderId;
    return `<button type="button" data-select-order="${o.orderId}" style="padding:6px 10px;border-radius:999px;border:1px solid #33110E;font-size:.78rem;font-weight:700;cursor:pointer;background:${isSelected ? "#33110E" : "#FFF8E7"};color:${isSelected ? "#FFD982" : "#33110E"}">${o.orderId} · ${getOrderStatusLabel(o)}</button>`;
  }).join("");
  const clearBtn = hasCompleted
    ? `<button type="button" data-clear-completed style="margin-left:auto;padding:5px 9px;border-radius:999px;border:1px dashed rgba(51,17,14,.4);background:transparent;color:#33110E;font-size:.74rem;cursor:pointer">Clear completed</button>`
    : "";
  switcher.innerHTML = tabsHtml + clearBtn;
}

let countdownInterval = null;

function renderTrackerContent() {
  const titleEl = $("#trkTitle");
  const metaEl = $("#trkMeta");
  const activeBox = $("#trkActiveBox");
  if (!titleEl || !metaEl || !activeBox) return;

  const currentOrder = getSelectedOrder();
  if (!currentOrder) {
    const switcher = $("#trkOrderSwitcher");
    if (switcher) switcher.style.display = "none";
    titleEl.textContent = "No active order yet";
    metaEl.textContent = "Place an order and pay with Flutterwave to track your 45-minute preparation countdown here.";
    activeBox.style.display = "none";
    return;
  }

  renderOrderSwitcher();
  activeBox.style.display = "block";
  const isDelivery = currentOrder.fulfillment === "delivery";
  titleEl.textContent = `Order ${currentOrder.orderId} · ${isDelivery ? "Delivery" : "Pickup"}`;
  metaEl.textContent = `Paid ${naira(currentOrder.total)} · Ref: ${currentOrder.txRef}`;

  const itemsHtml = [
    ...(currentOrder.items || []).map((i) => `<div style="display:flex;justify-content:space-between;margin-bottom:4px"><span>${i.qty} &times; ${i.name}</span><b>${naira(i.price * i.qty)}</b></div>`),
    isDelivery
      ? `<div style="display:flex;justify-content:space-between;margin-top:6px;padding-top:6px;border-top:1px dashed rgba(51,17,14,.2)"><span>Delivery fee</span><b>${naira(currentOrder.deliveryFee)}</b></div><div style="font-size:.82rem;opacity:.85;margin-top:4px">Address: ${currentOrder.customer?.address || ""}</div>`
      : `<div style="font-size:.82rem;opacity:.85;margin-top:6px">Pickup location: Opposite Assemblies Church, Alakahia</div>`,
    `<div style="margin-top:8px;text-align:right"><button type="button" data-remove-order="${currentOrder.orderId}" style="background:none;border:none;color:#7a2e25;font-size:.78rem;text-decoration:underline;cursor:pointer">Remove from tracker</button></div>`
  ].join("");
  if ($("#trkItemsSummary")) $("#trkItemsSummary").innerHTML = itemsHtml;

  const receiptMsg = [
    `Hello Adetams, I just paid for Order ${currentOrder.orderId}!`,
    `Amount Paid: ${naira(currentOrder.total)} (Ref: ${currentOrder.txRef})`,
    `Method: ${isDelivery ? "Delivery - " + (currentOrder.customer?.address || "") : "Pickup at Alakahia"}`,
    `Customer: ${currentOrder.customer?.name || ""} (${currentOrder.customer?.phone || ""})`,
    ...(currentOrder.items || []).map((i) => `- ${i.qty} x ${i.name}`)
  ].join("\n");
  if ($("#trkWhatsappBtn")) {
    $("#trkWhatsappBtn").href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(receiptMsg)}`;
  }

  function tick() {
    const order = getSelectedOrder();
    if (!order) return;
    const remainingMs = (order.readyAt || 0) - Date.now();
    const timerEl = $("#trkCountdown");
    const badgeEl = $("#trkStatusBadge");
    const labelEl = $("#trkTimerLabel");
    const delivery = order.fulfillment === "delivery";

    if (order.paymentStatus !== "PAID") {
      if (timerEl) timerEl.textContent = "--:--";
      if (labelEl) labelEl.textContent = "Awaiting Payment Verification";
      if (badgeEl) badgeEl.textContent = "Pending verification (timer starts after confirmation)";
      return;
    }

    if (order.fulfillmentStatus === "COMPLETED") {
      if (timerEl) timerEl.textContent = "00:00";
      if (labelEl) labelEl.textContent = "Order Status";
      if (badgeEl) badgeEl.textContent = "Completed";
      return;
    }

    if (remainingMs > 0) {
      const totalSec = Math.floor(remainingMs / 1000);
      const mins = String(Math.floor(totalSec / 60)).padStart(2, "0");
      const secs = String(totalSec % 60).padStart(2, "0");
      if (timerEl) timerEl.textContent = `${mins}:${secs}`;
      if (labelEl) labelEl.textContent = "Estimated Prep Countdown";
      if (badgeEl) {
        badgeEl.textContent = order.fulfillmentStatus === "DISPATCHED"
          ? "Rider is on the way"
          : order.fulfillmentStatus === "READY"
            ? (delivery ? "Ready for rider dispatch" : "Your order is ready for pickup!")
            : "Preparing your fresh order";
      }
    } else {
      if (timerEl) timerEl.textContent = "00:00";
      if (labelEl) labelEl.textContent = "Prep Window Complete";
      if (badgeEl) {
        badgeEl.textContent = order.fulfillmentStatus === "DISPATCHED"
          ? "Rider is on the way"
          : (delivery ? "Ready for rider dispatch" : "Your order is ready for pickup!");
      }
    }
  }

  tick();
  clearInterval(countdownInterval);
  countdownInterval = setInterval(tick, 1000);
}

function openTracker(on) {
  const modal = $("#trackerModal");
  if (!modal) return;
  modal.style.display = on ? "flex" : "none";
  modal.setAttribute("aria-hidden", String(!on));
  if (on) {
    renderTrackerContent();
  } else {
    clearInterval(countdownInterval);
  }
}

/* ---------- spotlight slideshow ---------- */
const SPOTLIGHT_SLIDES = [
  {
    eyebrow: "Our natural drinks",
    title: "Zobo and Tigernut, the natural way.",
    desc: "Crafted from real ingredients and served cold. Zobo brings a tangy, spiced hibiscus kick while tigernut delivers smooth, naturally sweet nourishment.",
    primaryTags: ["Hibiscus", "Pineapple", "Ginger"],
    secondaryTags: ["Tigernut", "Coconut", "Dates"],
    ctaText: "See the drinks",
    categoryJump: "Beverages",
    mainImg: "/img/can-zobo.webp",
    secImg: "/img/can-tigernut.webp",
    showSec: true
  },
  {
        eyebrow: "Savory meals",
    title: "Stir-Fry Spaghetti and Noodles.",
    desc: "Savory stir-fry spaghetti and noodles tossed with seasoned proteins and fresh veggies—cooked fresh for a hearty meal.",
    primaryTags: ["Stir-Fry Pasta", "Noodles", "45-Min Prep"],
    secondaryTags: ["Pickup or Delivery"],
    ctaText: "See savory meals",
    categoryJump: "Savory Meals",
    mainImg: "/img/stir-fry.jpg",
    secImg: "",
    showSec: false

  },
  {
    eyebrow: "Street favourite",
    title: "Crispy, stretchy Korean Hotdog.",
    desc: "Golden crunchy coating wrapped around savoury filling with drizzles of ketchup and mustard—hot, fun, and impossible to put down.",
    primaryTags: ["Golden Crust", "Savory Filling", "Hot & Fresh"],
    secondaryTags: ["Sweet & Savory"],
    ctaText: "See Korean hotdogs",
    categoryJump: "Korean Hotdog",
    mainImg: "/img/dish-hotdog.webp",
    secImg: "",
    showSec: false
  },
  {
    eyebrow: "Fresh from 3:00 PM",
    title: "Loaded Shawarma wraps.",
    desc: "Warm toasted wrap packed with juicy sausage, creamy dressing, crisp cabbage, and carrot—available daily starting from 3:00 PM.",
    primaryTags: ["From 3:00 PM", "Creamy Sauce", "Toasted Wrap"],
    secondaryTags: ["Fresh Veggies"],
    ctaText: "See shawarma",
    categoryJump: "Savory Meals",
    mainImg: "/img/dish-wrap.webp",
    secImg: "",
    showSec: false
  },
  {
    eyebrow: "Small bites",
    title: "Hot and crispy Golden Fries.",
    desc: "Lightly seasoned, golden-brown fries cooked crisp on the outside and fluffy inside—great on their own or paired with your meal.",
    primaryTags: ["Golden & Crispy", "Freshly Fried", "Small Bites"],
    secondaryTags: ["Great Pairing"],
    ctaText: "See small bites",
    categoryJump: "Small Bites",
    mainImg: "/img/dish-fries.webp",
    secImg: "",
    showSec: false
  },
  {
    eyebrow: "Chilled & creamy",
    title: "Layered Fruit Parfait.",
    desc: "Creamy yoghurt layered with fresh berries and crunchy granola for a refreshing, wholesome treat any time of day.",
    primaryTags: ["Fresh Berries", "Creamy Yoghurt", "Crunchy Granola"],
    secondaryTags: ["Refreshing Treat"],
    ctaText: "See parfait",
    categoryJump: "Parfait",
    mainImg: "/img/parfait.webp",
    secImg: "",
    showSec: false
  },
  {
    eyebrow: "Fruit blends",
    title: "Fresh Fruit Smoothie.",
    desc: "Smooth, chilled fruit goodness blended fresh to order. 500ml for ₦2,000 or 750ml for ₦3,500.",
    primaryTags: ["Fruit Blend", "Chilled Sip", "Natural Vibe"],
    secondaryTags: ["500ml ₦2,000", "750ml ₦3,500"],
    ctaText: "See smoothies",
    categoryJump: "Beverages",
    mainImg: "/img/smoothie.webp",
    secImg: "",
    showSec: false
  }
];

let spotIndex = 0;
let spotTimer = null;

function renderSpotlight(index) {
  spotIndex = ((index % SPOTLIGHT_SLIDES.length) + SPOTLIGHT_SLIDES.length) % SPOTLIGHT_SLIDES.length;
  const slide = SPOTLIGHT_SLIDES[spotIndex];

  if ($("#spotEyebrow")) $("#spotEyebrow").textContent = slide.eyebrow;
  if ($("#spotTitle")) $("#spotTitle").textContent = slide.title;
  if ($("#spotDesc")) $("#spotDesc").textContent = slide.desc;

  if ($("#spotTagsPrimary")) {
    $("#spotTagsPrimary").innerHTML = slide.primaryTags.map((t) => `<li>${t}</li>`).join("");
  }
  if ($("#spotTagsSecondary")) {
    $("#spotTagsSecondary").innerHTML = slide.secondaryTags.map((t) => `<li>${t}</li>`).join("");
  }

  const cta = $("#spotCta");
  if (cta) {
    cta.textContent = slide.ctaText;
    cta.dataset.catJump = slide.categoryJump;
  }

  const mainImg = $("#spotImgMain");
  const secImg = $("#spotImgSec");
  if (mainImg) {
    mainImg.src = slide.mainImg;
    mainImg.alt = slide.title;
    mainImg.classList.toggle("round", !slide.showSec && slide.mainImg.includes("dish-"));
  }
  if (secImg) {
    secImg.style.display = slide.showSec && slide.secImg ? "" : "none";
    if (slide.showSec && slide.secImg) {
      secImg.src = slide.secImg;
    }
  }

  if ($("#spotCounter")) {
    $("#spotCounter").textContent = `${spotIndex + 1} / ${SPOTLIGHT_SLIDES.length}`;
  }
}

function startSpotlightTimer() {
  clearInterval(spotTimer);
  spotTimer = setInterval(() => {
    renderSpotlight(spotIndex + 1);
  }, SPOTLIGHT_INTERVAL_SECONDS * 1000);
}

/* ---------- ui events ---------- */
let toastT;
function toast(t) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = t;
  el.classList.add("on");
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove("on"), 1800);
}

function openCart(on) {
  const drawer = $("#drawer");
  if (!on && document.activeElement && drawer?.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  drawer?.classList.toggle("on", on);
  $("#scrim")?.classList.toggle("on", on);
  drawer?.setAttribute("aria-hidden", String(!on));
}

function change(id, d) {
  const item = byId(id);
  if (d > 0 && item && isItemTimeBlocked(item)) {
    toast(`${item.name} is available from ${formatTimeWindowLabel(item.availableFromHour)}`);
    return;
  }
  cart[id] = Math.max(0, (cart[id] || 0) + d);
  if (!cart[id]) delete cart[id];
  saveCart();
  renderCart();
  renderMenu();
}

document.addEventListener("click", (e) => {
  const t = e.target.closest("button,a");
  if (!t) return;

  if (t.dataset.selectOrder) {
    selectedOrderId = t.dataset.selectOrder;
    renderTrackerContent();
  } else if (t.dataset.removeOrder !== undefined) {
    removeTrackedOrder(t.dataset.removeOrder);
  } else if (t.matches("[data-clear-completed]")) {
    clearCompletedTrackedOrders();
  } else if (t.dataset.cat) {
    activeCat = t.dataset.cat;
    renderCats();
    renderMenu();
  } else if (t.dataset.add) {
    change(t.dataset.add, 1);
    if (cart[t.dataset.add] > 0) {
      toast(byId(t.dataset.add).name + " added");
    }
  } else if (t.dataset.q) {
    change(t.dataset.id, Number(t.dataset.q));
  } else if (t.dataset.fulfillment) {
    setFulfillment(t.dataset.fulfillment);
  } else if (t.matches("[data-open-cart]")) {
    openCart(true);
  } else if (t.matches("[data-close-cart]")) {
    openCart(false);
  } else if (t.matches("[data-open-tracker]")) {
    openTracker(true);
  } else if (t.id === "closeTracker") {
    openTracker(false);
  } else if (t.id === "payFlw") {
    payWithFlutterwave();
  } else if (t.id === "spotPrev") {
    renderSpotlight(spotIndex - 1);
    startSpotlightTimer();
  } else if (t.id === "spotNext") {
    renderSpotlight(spotIndex + 1);
    startSpotlightTimer();
  } else if (t.id === "spotCta") {
    const targetCat = t.dataset.catJump;
    if (targetCat && CATS.includes(targetCat)) {
      activeCat = targetCat;
      renderCats();
      renderMenu();
    }
  } else if (t.dataset.copy) {
    const v = t.dataset.copy;
    const done = () => {
      t.textContent = "Copied";
      setTimeout(() => (t.textContent = "Copy"), 1400);
    };
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, () => {});
  }
});

$("#scrim")?.addEventListener("click", () => openCart(false));
$("#trackerModal")?.addEventListener("click", (e) => {
  if (e.target.id === "trackerModal") openTracker(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    openCart(false);
    openTracker(false);
  }
});

["cName", "cPhone", "cEmail", "cAddress", "cNote"].forEach((id) => {
  $("#" + id)?.addEventListener("input", renderCart);
});

renderCats();
renderMenu();
setFulfillment("pickup");
updateTrackerNavVisibility();
renderSpotlight(0);
startSpotlightTimer();
syncAllTrackedListeners();

const reviewModal = document.getElementById("reviewModal");
const reviewForm = document.getElementById("reviewForm");
const closeReviewBtn = document.getElementById("closeReview");
const reviewsList = document.getElementById("reviewsList");
const reviewRatingBadge = document.getElementById("reviewRatingBadge");

function openReviewModal(show) {
  if (!reviewModal) return;
  if (!show && document.activeElement && reviewModal.contains(document.activeElement)) {
    document.activeElement.blur();
  }
  reviewModal.style.display = show ? "flex" : "none";
  reviewModal.setAttribute("aria-hidden", String(!show));
  if (show) {
    document.getElementById("revName")?.focus();
  }
}

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-open-review]");
  if (trigger) {
    e.preventDefault();
    openReviewModal(true);
    return;
  }

  if (e.target.closest("#closeReview") || e.target === reviewModal) {
    openReviewModal(false);
  }
});

closeReviewBtn?.addEventListener("click", () => openReviewModal(false));

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && reviewModal?.style.display === "flex") {
    openReviewModal(false);
  }
});

function renderLiveReviews(reviews = []) {
  if (!reviewsList) return;
  if (!reviews.length) {
    if (reviewRatingBadge) reviewRatingBadge.innerHTML = "&#9733; 5.0 <span>(0 reviews)</span>";
    reviewsList.innerHTML = "<p>No reviews yet.</p>";
    return;
  }
  const avg = (reviews.reduce((s, r) => s + Number(r.rating || 5), 0) / reviews.length).toFixed(1);
  if (reviewRatingBadge) reviewRatingBadge.innerHTML = `&#9733; ${avg} <span>(${reviews.length} reviews)</span>`;
  reviewsList.innerHTML = reviews.map((r) => `
    <article>
      <div>${"★".repeat(Number(r.rating) || 5)}</div>
      <p>"${r.comment || ""}"</p>
      <b>— ${r.customerName || "Customer"}</b>
    </article>
  `).join("");
}

reviewForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const customerName = document.getElementById("revName")?.value.trim();
  const rating = Number(document.getElementById("revRating")?.value || 5);
  const itemOrdered = document.getElementById("revItem")?.value.trim() || "";
  const comment = document.getElementById("revComment")?.value.trim();
  if (!customerName || !comment) return;

  try {
    await saveReviewToCloud({ customerName, rating, itemOrdered, comment, createdAt: Date.now() });
    reviewForm.reset();
    openReviewModal(false);
    toast("Review posted!");
  } catch (err) {
    console.error("Failed to post review:", err);
    toast("Could not post review");
  }
});

watchReviews(renderLiveReviews);


const PAYMENT_API_BASE = "https://adatams-production.up.railway.app";
let hasVerifiedFlutterwaveReturn = false;

async function createOrderRecord(ids, subtotal, delFee, grandTotal, txRef, transactionId = "", paymentStatus = "PENDING_VERIFICATION", readyAtOverride = null, orderIdIn = "") {
  const cust = getCustomerForm();
  const now = Date.now();
  const orderId = orderIdIn || ("ADT-" + String(now).slice(-6) + "-" + Math.floor(Math.random() * 90 + 10));

  const items = ids.map((id) => {
    const m = byId(id);
    return { id: m.id, name: m.name, qty: cart[id], price: m.price };
  });

  const record = {
    orderId,
    txRef,
    transactionId: transactionId ? String(transactionId) : "",
    customer: cust,
    fulfillment,
    deliveryFee: delFee,
    subtotal,
    total: grandTotal,
    items,
    paymentStatus, // "PENDING_VERIFICATION" until backend verifies
    fulfillmentStatus: "PREPARING",
    createdAt: now,
    paidAt: paymentStatus === "PAID" ? now : null,
    readyAt: typeof readyAtOverride === "number" ? readyAtOverride : null
  };

  trackedOrders = [record, ...trackedOrders.filter((o) => o.orderId !== orderId)].slice(0, MAX_TRACKED_ORDERS);
  selectedOrderId = record.orderId;
  saveTrackedOrders();
  try {
    const history = JSON.parse(localStorage.getItem("adetams-orders-log") || "[]");
    history.unshift(record);
    localStorage.setItem("adetams-orders-log", JSON.stringify(history.slice(0, 50)));
  } catch (e) {}

  await saveOrderToCloud(record);
  attachOrderListener(record.orderId);

 
  updateTrackerNavVisibility();
  return record;
}

async function verifyOrderWithBackend(orderId, txRef, transactionId) {
  const res = await fetch(`${PAYMENT_API_BASE}/api/verify-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId, txRef, transactionId })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.verified) {
    throw new Error(data.error || "Payment could not be verified yet");
  }
  return data;
}

async function verifyTrackedOrder(orderId) {
  const existing = trackedOrders.find((o) => o.orderId === orderId);
  if (!existing) return null;
  const result = await verifyOrderWithBackend(
    existing.orderId,
    existing.txRef,
    existing.transactionId || ""
  );
  const resolvedOrderId = result.orderId || existing.orderId;
  trackedOrders = trackedOrders.map((o) =>
    o.orderId === resolvedOrderId
      ? {
          ...o,
          paymentStatus: "PAID",
          paidAt: o.paidAt || Date.now(),
          readyAt: typeof result.readyAt === "number" ? result.readyAt : o.readyAt
        }
      : o
  );
  saveTrackedOrders();
  attachOrderListener(resolvedOrderId);
  renderTrackerContent();
  return result;
}

async function verifyReturnFromFlutterwave() {
  if (hasVerifiedFlutterwaveReturn) return;
  hasVerifiedFlutterwaveReturn = true;

  const params = new URLSearchParams(window.location.search);
  const status = (params.get("status") || "").toLowerCase();
  const txRef = params.get("tx_ref") || "";
  const transactionId = params.get("transaction_id") || "";
  let orderId = params.get("order_id") || "";

  if (!orderId && !txRef && !transactionId) return;

  if (!orderId) {
    try {
      const active = JSON.parse(localStorage.getItem("adetams_active_order") || "null");
      if (active && (!txRef || active.txRef === txRef)) {
        orderId = active.orderId || "";
      }
    } catch (e) {}
  }

  try {
    if (status === "cancelled" || status === "failed") {
      toast("Payment was not completed.");
      return;
    }

    const result = await verifyOrderWithBackend(orderId, txRef, transactionId);
    const resolvedOrderId = result.orderId || orderId;
    if (resolvedOrderId) {
      selectedOrderId = resolvedOrderId;
      trackedOrders = trackedOrders.map((o) =>
        o.orderId === resolvedOrderId
          ? {
              ...o,
              paymentStatus: "PAID",
              transactionId: transactionId ? String(transactionId) : o.transactionId,
              paidAt: o.paidAt || Date.now(),
              readyAt: typeof result.readyAt === "number" ? result.readyAt : o.readyAt
            }
          : o
      );
      saveTrackedOrders();
      attachOrderListener(resolvedOrderId);
      cart = {};
      saveCart();
      renderCart();
      renderMenu();
      renderTrackerContent();
      openTracker(true);
      toast("Payment verified! Order is now being prepared.");
    }
    localStorage.removeItem("adetams_active_order");
  } catch (err) {
    console.warn("Return verification pending/failed:", err);
    if (orderId) {
      selectedOrderId = orderId;
      renderTrackerContent();
      openTracker(true);
    }
    toast("Payment received—confirming status shortly.");
  } finally {
    const cleanUrl = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, cleanUrl);
  }
}

verifyReturnFromFlutterwave();

async function payWithFlutterwave() {
  const ids = typeof getCartIds === "function" ? getCartIds() : Object.keys(cart);
  const subtotal = getSubtotal(ids);
  const delFee = getDeliveryFee(ids);
  const grandTotal = subtotal + delFee;
  if (!validateCheckout(ids, grandTotal)) return;

  const cust = getCustomerForm();
  const now = Date.now();
  const orderId = "ADT-" + String(now).slice(-6) + "-" + Math.floor(Math.random() * 90 + 10);
  const txRef = "ADETAMS_" + now + "_" + Math.floor(Math.random() * 900 + 100);

  const payBtn = document.getElementById("payFlw");
  if (payBtn) {
    payBtn.disabled = true;
    payBtn.textContent = "Redirecting to Flutterwave...";
  }

  try {
    const items = ids.map((id) => {
      const m = byId(id);
      return { id: m.id, name: m.name, qty: cart[id], price: m.price };
    });

    if (typeof createOrderRecord === "function") {
      await createOrderRecord(ids, subtotal, delFee, grandTotal, txRef, "", "PENDING_VERIFICATION", null, orderId);
    }

    const activeOrder = {
      orderId,
      txRef,
      total: grandTotal,
      fulfillment,
      address: fulfillment === "delivery" ? cust.address : "Pickup at Alakahia",
      items,
      customer: cust,
      createdAt: now,
      paymentStatus: "PENDING_VERIFICATION"
    };
    localStorage.setItem("adetams_active_order", JSON.stringify(activeOrder));

    const redirectUrl = new URL(window.location.origin + window.location.pathname);
    redirectUrl.searchParams.set("order_id", orderId);
    redirectUrl.searchParams.set("tx_ref", txRef);

    const res = await fetch(`${PAYMENT_API_BASE}/api/create-payment`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        txRef,
        amount: grandTotal,
        currency: "NGN",
        customer: {
          email: cust.email,
          name: cust.name,
          phone_number: cust.phone
        },
        meta: {
          orderId,
          fulfillment,
          address: fulfillment === "delivery" ? cust.address : "Pickup at Alakahia",
          prep_minutes: PREP_MINUTES,
          items_summary: items.map((i) => `${i.qty}x ${i.name}`).join(", ")
        },
        redirectUrl: redirectUrl.toString()
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.checkoutUrl) {
      throw new Error(data.error || "Unable to initialize payment.");
    }

    window.location.href = data.checkoutUrl;
  } catch (err) {
    console.error("Flutterwave checkout error:", err);
    toast(err.message || "Payment initialization failed.");
    if (payBtn) {
      payBtn.disabled = false;
      payBtn.textContent = "Pay Now with Flutterwave";
    }
  }
}
