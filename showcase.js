/* Swipe menu showcase: drag/swipe, arrows, dots, keyboard, bottom sheet. */
(function () {
    const SLIDES = [
    { id: "noodles", title: "Noodles Menu", price: "From ₦1,800", sub: "Classic, protein and special noodles", img: "/img/menu-noodles.webp", alt: "Adetams noodles menu with prices", list: "noodles" },
    { id: "drinks", title: "Drinks & Juices", price: "₦2,500 (500ml) · ₦3,000 (750ml)", sub: "Zobo, tigernut, detox, beetroot and fresh juices", img: "/img/menu-drinks.webp", alt: "Adetams drinks and juices price list", list: "drinks" },
    { id: "shawarma", title: "Shawarma & Combos", price: "Beef shawarma ₦3,000", sub: "Combos with zobo, tigernut, smoothie or juice", img: "/img/menu-shawarma.webp", alt: "Adetams shawarma menu with combos", list: "shawarma" },
    { id: "smoothie", title: "Fresh Smoothies", price: "₦2,000 (500ml) · ₦3,500 (750ml)", sub: "Kiwi, berry, mango and more, blended fresh", img: "/img/smoothies-row.webp", alt: "Four fresh smoothies in clear cups", cut: true, list: "smoothie" }
  ];
  /* What shows when you tap "See full menu". Each entry is an item id from the MENU in app.js,
     or [display name, id for 500ml, id for 750ml] for drinks sold in two sizes. Prices come from app.js. */
  const LISTS = {
    noodles: [
      ["Classic noodles", ["nd-plain", "nd-egg", "nd-stirfry", "nd-suya"]],
      ["Noodles with protein", ["nd-chicken", "nd-beef", "nd-sausage"]],
      ["Protein and egg", ["nd-chickegg", "nd-beefegg", "nd-mixed"]],
      ["Specials", ["nd-stirfried", "nd-loaded"]],
      ["Add-ons", ["ad-egg", "ad-chicken", "ad-beef", "ad-veg"]]
    ],
    drinks: [
      ["Natural drinks and juices (500ml / 750ml)", [
        ["Tigernut Drink", "tigernut", "tigernut750"],
        ["Zobo Drink", "zobo", "zobo750"],
        ["Tigernut with Banana", "tnbanana", "tnbanana750"],
        ["Detox Drink", "detox", "detox750"],
        ["Beetroot Drink", "beetroot", "beetroot750"],
        ["Pineapple Juice", "pineapple", "pineapple750"],
        ["Watermelon Juice", "watermelon", "watermelon750"],
        ["Glow Up Juice", "glowup", "glowup750"],
        ["Fruit Mix Juice", "fruitmix", "fruitmix750"],
        ["Smoothie", "smoothie", "smoothie750"]
      ]],
      ["Food", ["indomie", "toast", "chips"]]
    ],
    shawarma: [
      ["Shawarma (served from 3:00 PM)", ["shawarma", "shawarma-sausage", "shawarma-beef"]],
      ["Combos (served from 3:00 PM)", ["combo-zobo", "combo-tigernut", "combo-smoothie", "combo-juice"]]
    ],
    smoothie: [
      ["Fresh smoothies", [["Smoothie", "smoothie", "smoothie750"]]]
    ]
  };
  const root = document.getElementById("sc");
  if (!root) return;
  const view = root.querySelector(".sc-view");
  const dotsEl = root.querySelector(".sc-dots");
  const countEl = root.querySelector("#scCount");
  const sheet = root.querySelector(".sc-sheet");
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const N = SLIDES.length;
  let pos = 0, cur = 0, raf = 0;

  view.innerHTML = SLIDES.map((s, i) => `
    <div class="sc-slide" data-i="${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${N}: ${s.title}">
      <div class="sc-hero${s.cut ? " cut" : ""}"><img src="${s.img}" alt="${s.alt}" ${i ? 'loading="lazy"' : ""} draggable="false"></div>
      <div class="sc-name">${s.title}</div>
      <div class="sc-price">${s.price}</div>
      <div class="sc-sub">${s.sub}</div>
      <button class="sc-btn" type="button" data-sc-open="${i}">${s.cut ? "Choose size &amp; add" : "See full menu"}</button>
    </div>`).join("");
  dotsEl.innerHTML = SLIDES.map((s, i) => `<button type="button" data-sc-go="${i}" aria-label="Go to ${s.title}"></button>`).join("");
  const slides = Array.from(view.children);
  const dots = Array.from(dotsEl.children);

  function layout(p) {
    slides.forEach((el, i) => {
      const o = i - p, a = Math.abs(o), k = Math.min(a, 1);
      if (a > 1.5) { el.style.visibility = "hidden"; return; }
      el.style.visibility = "";
      el.style.transform = `translateX(${o * 84}%) scale(${1 - k * 0.16})`;
      el.style.opacity = String(Math.max(0, 1 - a * 0.85));
      el.style.filter = k > 0.02 ? `blur(${(k * 7).toFixed(1)}px)` : "";
      el.style.zIndex = String(10 - Math.round(a * 5));
      const live = a < 0.5;
      el.style.pointerEvents = live ? "auto" : "none";
      el.setAttribute("aria-hidden", live ? "false" : "true");
      el.querySelectorAll("button").forEach((b) => (b.tabIndex = live ? 0 : -1));
    });
    const c = Math.max(0, Math.min(N - 1, Math.round(p)));
    if (c !== cur || !dots[c].hasAttribute("aria-current")) {
      cur = c;
      dots.forEach((d, i) => (i === c ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
      countEl.textContent = `${c + 1} / ${N}`;
    }
  }
  function animateTo(target, ms) {
    cancelAnimationFrame(raf);
    target = Math.max(0, Math.min(N - 1, target));
    if (reduce || !ms) { pos = target; layout(pos); return; }
    const from = pos, t0 = performance.now();
    (function step(now) {
      const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      pos = from + (target - from) * e; layout(pos);
      if (t < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  const go = (i) => animateTo(i, 520);

  /* drag / swipe */
  let down = false, drag = false, sx = 0, sy = 0, sp = 0, lastX = 0, lastT = 0, vel = 0, blockClick = false;
  view.addEventListener("pointerdown", (e) => {
    if (root.classList.contains("open") || (e.pointerType === "mouse" && e.button !== 0)) return;
    down = true; drag = false; sx = lastX = e.clientX; sy = e.clientY; sp = pos; lastT = performance.now(); vel = 0;
    cancelAnimationFrame(raf);
  });
  view.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!drag) {
      if (Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) { drag = true; view.classList.add("drag"); try { view.setPointerCapture(e.pointerId); } catch (_) {} }
      else return;
    }
    const w = view.clientWidth * 0.84;
    let p = sp - dx / w;
    if (p < 0) p *= 0.35; if (p > N - 1) p = N - 1 + (p - (N - 1)) * 0.35;
    pos = p; layout(pos);
    const now = performance.now(), dt = Math.max(1, now - lastT);
    vel = (e.clientX - lastX) / dt; lastX = e.clientX; lastT = now;
  });
  function end() {
    if (!down) return;
    down = false; view.classList.remove("drag");
    if (!drag) return;
    blockClick = true; setTimeout(() => (blockClick = false), 60);
    let t = Math.round(pos - vel * 2.2);
    t = Math.max(Math.floor(sp) - 1, Math.min(Math.ceil(sp) + 1, t));
    go(t);
  }
  view.addEventListener("pointerup", end);
  view.addEventListener("pointercancel", end);
  root.addEventListener("click", (e) => { if (blockClick) { e.preventDefault(); e.stopPropagation(); } }, true);

  /* arrows, dots, keyboard */
  root.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.scGo != null) go(Number(t.dataset.scGo));
    else if (t.classList.contains("prev")) go(cur - 1);
    else if (t.classList.contains("next")) go(cur + 1);
    else if (t.dataset.scOpen != null) openSheet(Number(t.dataset.scOpen));
    else if (t.classList.contains("sc-x") || t.classList.contains("sc-scrim")) closeSheet();
  });
  root.querySelector(".sc-scrim").addEventListener("click", closeSheet);
  root.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") go(cur + 1);
    else if (e.key === "ArrowLeft") go(cur - 1);
    else if (e.key === "Escape") closeSheet();
  });

  /* bottom sheet */
  const A = () => window.ADETAMS || { menu: [], cart: () => ({}), naira: (n) => "₦" + n };
  const pct = (n) => (n * 100).toFixed(3) + "%";
  function cartSummary() {
    const api = A(), cart = api.cart();
    let n = 0, total = 0;
    Object.keys(cart).forEach((id) => {
      const m = api.menu.find((x) => x.id === id), q = cart[id];
      if (m && q > 0) { n += q; total += (typeof m.price === "number" ? m.price : 0) * q; }
    });
    return { n, total };
  }
  const escapeHtml = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  /* the + button, or a  - 2 +  stepper once the item is in the order */
  function ctl(id) {
    const q = A().cart()[id] || 0, m = A().menu.find((x) => x.id === id), nm = escapeHtml(m ? m.name : id);
    return q > 0
      ? `<button type="button" class="sc-minus" data-q="-1" data-id="${id}" aria-label="Remove one ${nm}">&minus;</button><em>${q}</em><button type="button" data-add="${id}" aria-label="Add one more ${nm}">+</button>`
      : `<button type="button" data-add="${id}" aria-label="Add ${nm}">+</button>`;
  }
  function refreshSheet() {
    const { n, total } = cartSummary();
    sheet.querySelectorAll("[data-ctl]").forEach((c) => {
      const html = ctl(c.dataset.ctl);
      if (c.innerHTML !== html) c.innerHTML = html;
      c.closest(".sc-line").classList.toggle("in", (A().cart()[c.dataset.ctl] || 0) > 0);
    });
    const vo = sheet.querySelector(".sc-vo");
    if (vo) vo.textContent = n ? `Checkout \u00b7 ${n} item${n > 1 ? "s" : ""} \u00b7 ${A().naira(total)}` : "View my order";
  }
  window.addEventListener("adetams:cart", refreshSheet);

  function line(label, id) {
    const m = A().menu.find((x) => x.id === id);
    if (!m) return "";
    return `<div class="sc-line"><div class="sc-info"><b>${escapeHtml(label || m.name)}</b><span>${A().naira(m.price)}</span></div><div class="sc-ctl" data-ctl="${id}"></div></div>`;
  }
  function openSheet(i) {
    const s = SLIDES[i], body = sheet.querySelector(".sc-sh-body"), foot = sheet.querySelector(".sc-sh-foot");
    sheet.querySelector("h3").textContent = s.title;
    sheet.querySelector(".sc-zoom").hidden = true;
    body.innerHTML = LISTS[s.list].map(([head, items]) => `
      <div class="sc-sec"><h4>${head}</h4>${items.map((it) => {
        if (typeof it === "string") return line("", it);
        const [name, a, b] = it;
        return `<div class="sc-pair"><div class="sc-pname">${name}</div>${line("500ml", a)}${line("750ml", b)}</div>`;
      }).join("")}</div>`).join("") +
      `<small>Tap + to add. Use &minus; and + to change how many. Pay securely online with Flutterwave.</small>`;
    foot.innerHTML = `<button class="full sc-vo" type="button" data-open-cart>View my order</button>`;
    body.scrollTop = 0; body.scrollLeft = 0;
    refreshSheet();
    root.classList.add("open");
    document.body.classList.add("sc-lock");
    root.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    sheet.setAttribute("aria-hidden", "false");
    sheet.querySelector(".sc-x").focus({ preventScroll: true });
  }
  function closeSheet() { root.classList.remove("open"); document.body.classList.remove("sc-lock"); sheet.setAttribute("aria-hidden", "true"); }
  /* opening the cart from inside the sheet should tuck the sheet away */
  sheet.addEventListener("click", (e) => { if (e.target.closest("[data-open-cart]")) closeSheet(); });

  layout(0);
  /* small nudge the first time the section scrolls into view, so people know it swipes */
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((en) => {
      if (en[0].isIntersecting) {
        io.disconnect();
        setTimeout(() => { if (!down && pos === 0) { animateTo(0.22, 380); setTimeout(() => { if (!down) animateTo(0, 520); }, 460); } }, 500);
      }
    }, { threshold: 0.6 });
    io.observe(root);
  }
})();