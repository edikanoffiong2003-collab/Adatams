/* Adetams: send people back to the welcome video when nobody touches the order page.
   Put ONE line before </body> in order.html:   <script src="idle-return.js"></script>   */
(function () {
  "use strict";
  var HOME_URL     = "index.html"; // the welcome video page
  var IDLE_SECONDS = 60;           // no touch/click/scroll/typing for this long -> show the warning
  var WARN_SECONDS = 10;           // warning countdown before going back

  var idleTimer = 0, warnTimer = 0, left = 0, box = null;

  function build() {
    box = document.createElement("div");
    box.setAttribute("role", "alertdialog");
    box.setAttribute("aria-live", "assertive");
    box.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;max-width:420px;margin:0 auto;" +
      "background:#33110E;color:#FFF3DC;border:2px solid #F6C04A;border-radius:18px;padding:14px 16px;font:700 15px/1.35 Montserrat,system-ui,Arial,sans-serif;" +
      "box-shadow:0 12px 34px rgba(0,0,0,.45);display:none;text-align:center";
    box.innerHTML = '<div id="adtIdleMsg"></div><div style="margin-top:6px;font-weight:500;font-size:13px;opacity:.85">Tap anywhere to keep ordering</div>';
    document.body.appendChild(box);
  }

  function hideWarn() { clearInterval(warnTimer); if (box) box.style.display = "none"; }

  function goHome() { hideWarn(); location.href = HOME_URL; }

  function showWarn() {
    left = WARN_SECONDS;
    var msg = document.getElementById("adtIdleMsg");
    box.style.display = "block";
    (function tick() { msg.textContent = "Still there? Going back to the video in " + left + "s"; })();
    clearInterval(warnTimer);
    warnTimer = setInterval(function () {
      left--;
      if (left <= 0) return goHome();
      document.getElementById("adtIdleMsg").textContent = "Still there? Going back to the video in " + left + "s";
    }, 1000);
  }

  function reset() {
    hideWarn();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(showWarn, IDLE_SECONDS * 1000);
  }

  function init() {
    build();
    ["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart", "input"].forEach(function (ev) {
      window.addEventListener(ev, reset, { passive: true, capture: true });
    });
    reset();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
