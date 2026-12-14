/* ==========================================================================
   THE TEACHER VAULT — COOKIE CHOICE + SOVRN COMMERCE (UK and USA, every page)
   ==========================================================================
   Loaded by region.js, which is in the <head> of every page.

   - Shows a small notice asking the visitor to Accept or Reject affiliate cookies.
   - The Sovrn Commerce script (which can set affiliate cookies) is ONLY loaded
     after the visitor presses Accept. If they press Reject, it never loads.
   - The choice is remembered in this browser's local storage (tv_sovrn_consent).
   - A "Cookie settings" link is added to the footer so the choice can be changed.
   ========================================================================== */
(function () {
  "use strict";

  var SOVRN_KEY = "000ec9d71680f2e02a74703e2e02ef3d"; // public site key from Sovrn Commerce
  var STORE = "tv_sovrn_consent";
  var sovrnLoaded = false;

  function getChoice() {
    try { return localStorage.getItem(STORE); } catch (e) { return null; }
  }
  function setChoice(v) {
    try { localStorage.setItem(STORE, v); } catch (e) {}
  }

  function loadSovrn() {
    if (sovrnLoaded || !SOVRN_KEY) return;
    sovrnLoaded = true;
    window.vglnk = window.vglnk || { key: SOVRN_KEY };
    var s = document.createElement("script");
    s.type = "text/javascript";
    s.async = true;
    s.src = "https://cdn.viglink.com/api/vglnk.js";
    s.setAttribute("data-tv-sovrn", "1");
    document.body.appendChild(s);
  }

  function addStyles() {
    if (document.getElementById("tv-consent-style")) return;
    var css =
      ".tv-consent{position:fixed;left:12px;right:12px;bottom:12px;z-index:100000;max-width:560px;margin:0 auto;" +
      "background:var(--board-green,#1e3a30);color:var(--chalk-white,#f5f2e8);border:2px solid var(--gold,#c9a24b);" +
      "border-radius:14px;padding:16px 18px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-family:var(--font-body,system-ui,sans-serif);" +
      "font-size:15px;line-height:1.45}" +
      ".tv-consent p{margin:0 0 12px;color:inherit}" +
      ".tv-consent a{color:var(--gold-light,#e2c680);text-decoration:underline}" +
      ".tv-consent__title{font-weight:700;font-size:17px;margin:0 0 6px}" +
      ".tv-consent__btns{display:flex;gap:10px;flex-wrap:wrap}" +
      ".tv-consent__btn{flex:1 1 120px;min-height:44px;padding:10px 16px;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;" +
      "border:2px solid var(--gold,#c9a24b)}" +
      ".tv-consent__btn--accept{background:var(--gold,#c9a24b);color:var(--ink,#23291f)}" +
      ".tv-consent__btn--reject{background:transparent;color:var(--chalk-white,#f5f2e8)}" +
      ".tv-consent__btn:focus-visible,.tv-consent a:focus-visible,.tv-cookie-settings:focus-visible{outline:3px solid #fff;outline-offset:2px}" +
      ".tv-cookie-settings{background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer}" +
      "@media (max-width:420px){.tv-consent{left:8px;right:8px;bottom:8px;padding:14px}}" +
      "@media print{.tv-consent{display:none}}";
    var st = document.createElement("style");
    st.id = "tv-consent-style";
    st.textContent = css;
    document.head.appendChild(st);
  }

  var banner = null;

  function hideBanner() {
    if (banner && banner.parentNode) banner.parentNode.removeChild(banner);
    banner = null;
  }

  function showBanner(moveFocus) {
    addStyles();
    if (banner) { if (moveFocus) banner.querySelector("button").focus(); return; }
    banner = document.createElement("div");
    banner.className = "tv-consent";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-modal", "false");
    banner.setAttribute("aria-labelledby", "tv-consent-title");
    banner.setAttribute("aria-describedby", "tv-consent-text");
    banner.innerHTML =
      '<p class="tv-consent__title" id="tv-consent-title">Affiliate cookies</p>' +
      '<p id="tv-consent-text">We use Sovrn Commerce to turn some links to shops into affiliate links. If you buy through one, we may earn a small commission at no extra cost to you. Sovrn may set cookies to record this. It only loads if you accept. <a href="/privacy#cookies">More in our privacy policy</a>.</p>' +
      '<div class="tv-consent__btns">' +
      '<button type="button" class="tv-consent__btn tv-consent__btn--accept" data-tv-consent="accepted">Accept</button>' +
      '<button type="button" class="tv-consent__btn tv-consent__btn--reject" data-tv-consent="rejected">Reject</button>' +
      "</div>";
    banner.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("[data-tv-consent]") : null;
      if (!b) return;
      var v = b.getAttribute("data-tv-consent");
      setChoice(v);
      hideBanner();
      if (v === "accepted") loadSovrn();
      var link = document.querySelector(".tv-cookie-settings");
      if (link) link.focus();
    });
    document.body.appendChild(banner);
    if (moveFocus) banner.querySelector("button").focus();
  }

  function addFooterLink() {
    var foot = document.querySelector(".footer-bottom") || document.querySelector(".site-footer");
    if (!foot || foot.querySelector(".tv-cookie-settings")) return;
    var span = document.createElement("span");
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tv-cookie-settings";
    btn.textContent = "Cookie settings";
    btn.addEventListener("click", function () { showBanner(true); });
    span.appendChild(btn);
    foot.appendChild(span);
  }

  function init() {
    addStyles();
    addFooterLink();
    // The footer is rebuilt by script.js, so put the link back if that happens.
    var foot = document.getElementById("site-footer");
    if (foot && window.MutationObserver) {
      new MutationObserver(addFooterLink).observe(foot, { childList: true, subtree: true });
    }
    var c = getChoice();
    if (c === "accepted") loadSovrn();
    else if (c !== "rejected") showBanner(false);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
