/* ============================================================
   EDIT HERE: your WhatsApp number, prices and menu items.
   - WA_NUMBER: country code + number, no plus or spaces (Nigeria: 234 + number without the 0)
   - price: a number in naira (for example 1500) or null to show "Ask for price"
   - status: "available" or "soon" (soon = greyed out, cannot be added)
   - tag: "BESTSELLER", "POPULAR", "NEW" or "" for none
   ============================================================ */
const WA_NUMBER = "2349114662901";
const MENU = [
  { id: "zobo", cat: "Beverages", name: "Zobo Drink", img: "img/can-zobo.webp", kind: "cut", tag: "BESTSELLER", price: null, status: "available",
    desc: "Hibiscus, pineapple and ginger. 100% natural, served chilled." },
  { id: "tigernut", cat: "Beverages", name: "Tigernut Drink", img: "img/can-tigernut.webp", kind: "cut", tag: "POPULAR", price: null, status: "available",
    desc: "Tigernut, ginger, coconut and dates. Shake well before drinking." },
  { id: "smoothie", cat: "Beverages", name: "Smoothie", img: "", kind: "cut", tag: "", price: null, status: "soon",
    desc: "Fresh fruit smoothie. Not available for now, photo coming soon." },
  { id: "parfait", cat: "Parfait", name: "Fruit Parfait", img: "img/parfait.webp", kind: "cut", tag: "NEW", price: null, status: "available",
    desc: "Creamy yoghurt layered with strawberries, blueberries and crunchy granola." },
  { id: "hotdog", cat: "Korean Hotdog", name: "Korean Hotdog", img: "img/dish-hotdog.webp", kind: "round", tag: "POPULAR", price: null, status: "available",
    desc: "Crispy golden coating, stretchy melted cheese, ketchup and mustard." },
  { id: "jollof", cat: "Savory Meals", name: "Jollof and Chicken", img: "img/dish-jollof.webp", kind: "round", tag: "", price: null, status: "available",
    desc: "Smoky jollof rice with peas and carrots, topped with grilled chicken." },
  { id: "shawarma", cat: "Savory Meals", name: "Shawarma", img: "img/dish-wrap.webp", kind: "round", tag: "BESTSELLER", price: null, status: "available",
    desc: "Toasted wrap loaded with sausage, creamy sauce, cabbage and carrot." },
  { id: "fries", cat: "Small Bites", name: "Golden Fries", img: "img/dish-fries.webp", kind: "cut", tag: "", price: null, status: "available",
    desc: "Hot, golden and crispy. Perfect with any drink." },
];
const CATS = ["All", "Beverages", "Parfait", "Korean Hotdog", "Savory Meals", "Small Bites"];
const CAT_IMG = { Beverages: "img/can-zobo.webp", Parfait: "img/parfait.webp", "Korean Hotdog": "img/dish-hotdog.webp", "Savory Meals": "img/dish-jollof.webp", "Small Bites": "img/dish-fries.webp" };
const CAT_CUT = { Beverages: 1, Parfait: 1, "Small Bites": 1 };

const $ = (s, r = document) => r.querySelector(s);
const naira = (n) => "₦" + n.toLocaleString("en-NG");
let cart = {};
try { cart = JSON.parse(localStorage.getItem("adetams-cart") || "{}") || {}; } catch (e) { cart = {}; }
const save = () => { try { localStorage.setItem("adetams-cart", JSON.stringify(cart)); } catch (e) {} };
const byId = (id) => MENU.find((m) => m.id === id);
let activeCat = "All";

/* ---------- category row ---------- */
function renderCats() {
  $("#catRow").innerHTML = CATS.map((c) => {
    const icon = c === "All"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="#33110E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/></svg>'
      : `<img src="${CAT_IMG[c]}" alt="" class="${CAT_CUT[c] ? "cut" : ""}" width="62" height="62" loading="lazy">`;
    return `<button class="cat" data-cat="${c}" aria-pressed="${c === activeCat}"><span class="ic">${icon}</span>${c}</button>`;
  }).join("");
}

/* ---------- menu ---------- */
function renderMenu() {
  const list = MENU.filter((m) => activeCat === "All" || m.cat === activeCat);
  $("#grid").innerHTML = list.map((m) => {
    const soon = m.status === "soon";
    const tag = soon ? '<span class="tag off">NOT AVAILABLE</span>' : m.tag ? `<span class="tag ${m.tag === "BESTSELLER" ? "" : "pop"}">${m.tag}</span>` : "";
    const pic = soon
      ? `<div class="pic soon"><span>Photo coming soon</span>${tag}</div>`
      : `<div class="pic"><img src="${m.img}" alt="${m.name}" class="${m.kind === "round" ? "round" : ""}" loading="lazy">${tag}</div>`;
    const price = m.price ? `<span class="price">${naira(m.price)}</span>` : '<span class="price ask">Ask for price</span>';
    const inCart = cart[m.id] > 0;
    return `<article class="card">${pic}<div class="body"><span class="cat-name">${m.cat}</span><h3>${m.name}</h3><p>${m.desc}</p>
      <div class="buy">${price}<button class="add ${inCart ? "in" : ""}" data-add="${m.id}" ${soon ? "disabled" : ""}>${soon ? "Unavailable" : inCart ? "Added (" + cart[m.id] + ")" : '<span class="plus">+</span>Add'}</button></div></div></article>`;
  }).join("");
}

/* ---------- cart ---------- */
const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
function renderCart() {
  const ids = Object.keys(cart).filter((id) => cart[id] > 0 && byId(id));
  $("#dList").innerHTML = ids.length
    ? ids.map((id) => { const m = byId(id); return `<div class="line"><img src="${m.img || "img/tn-2.webp"}" alt=""><div><b>${m.name}</b><small>${m.price ? naira(m.price) : "Price on order"}</small></div><div class="qty"><button data-q="-1" data-id="${id}" aria-label="Less ${m.name}">&minus;</button><span>${cart[id]}</span><button data-q="1" data-id="${id}" aria-label="More ${m.name}">+</button></div></div>`; }).join("")
    : '<div class="empty"><b>Your order is empty.</b><br>Pick something from the menu and tap Add.</div>';
  document.querySelectorAll(".cart-count").forEach((e) => { e.textContent = count(); });
  const total = ids.reduce((s, id) => s + (byId(id).price || 0) * cart[id], 0);
  const allPriced = ids.every((id) => byId(id).price);
  $("#dTotal").textContent = ids.length && allPriced && total ? "Total: " + naira(total) : "";
  const send = $("#send");
  send.setAttribute("aria-disabled", ids.length ? "false" : "true");
  send.href = waLink(ids);
}
function waLink(ids) {
  const lines = ids.map((id) => `- ${cart[id]} x ${byId(id).name}`);
  const name = ($("#cName").value || "").trim();
  const note = ($("#cNote").value || "").trim();
  const msg = ["Hello Adetams, I would like to order:", ...lines, name ? "Name: " + name : "", note ? "Note: " + note : "", "Thank you!"].filter(Boolean).join("\n");
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
}
let toastT;
function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("on"), 1600); }
function openCart(on) { $("#drawer").classList.toggle("on", on); $("#scrim").classList.toggle("on", on); $("#drawer").setAttribute("aria-hidden", String(!on)); }
function change(id, d) { cart[id] = Math.max(0, (cart[id] || 0) + d); if (!cart[id]) delete cart[id]; save(); renderCart(); renderMenu(); }

document.addEventListener("click", (e) => {
  const t = e.target.closest("button,a");
  if (!t) return;
  if (t.dataset.cat) { activeCat = t.dataset.cat; renderCats(); renderMenu(); }
  else if (t.dataset.add) { change(t.dataset.add, 1); toast(byId(t.dataset.add).name + " added"); }
  else if (t.dataset.q) change(t.dataset.id, Number(t.dataset.q));
  else if (t.matches("[data-open-cart]")) openCart(true);
  else if (t.matches("[data-close-cart]")) openCart(false);
  else if (t.dataset.copy) { const v = t.dataset.copy; const done = () => { t.textContent = "Copied"; setTimeout(() => (t.textContent = "Copy"), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(v).then(done, () => {}); }
});
$("#scrim").addEventListener("click", () => openCart(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") openCart(false); });
["cName", "cNote"].forEach((id) => $("#" + id).addEventListener("input", renderCart));

renderCats(); renderMenu(); renderCart();
