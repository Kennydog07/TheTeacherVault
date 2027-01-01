/* The Teacher Vault: first-party, cookieless click counting.
   Every page loads this file with <script defer src="/analytics.js"></script>.

   What it does: when someone selects a "Buy on Gumroad" link or a free PDF download link,
   it sends one anonymous event to our own Netlify function (/api/event) using
   navigator.sendBeacon. The event contains only the event type (buy, sample or free),
   the product id or file path, the page path and the site edition (uk/us).

   What it does not do: no cookies, no local storage, no identifiers, no third-party
   scripts, no cross-site tracking. Browsers that send "Do Not Track" or
   "Global Privacy Control" are skipped entirely.

   Page views are counted separately by Netlify Analytics on the server (no script).
   A "buy" event is a click, not a sale; Gumroad reports actual sales. */
(function () {
  try {
    if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl === true) return;
    if (!navigator.sendBeacon || location.protocol !== "https:") return;
  } catch (e) { return; }

  function send(ev, product) {
    try {
      var data = JSON.stringify({
        e: ev,
        p: String(product || "").slice(0, 160),
        pg: location.pathname.slice(0, 160),
        r: location.pathname.indexOf("/us/") === 0 || location.pathname === "/us" ? "us" : "uk"
      });
      navigator.sendBeacon("/api/event", new Blob([data], { type: "text/plain" }));
    } catch (e) { /* analytics must never break the page */ }
  }

  function onClick(evt) {
    try {
      var a = evt.target && evt.target.closest ? evt.target.closest("a[href]") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var url = new URL(href, location.href);
      if (/(^|\.)gumroad\.com$/.test(url.hostname)) {
        var id = a.getAttribute("data-product") || a.getAttribute("data-us-product") || "gumroad" + url.pathname.replace(/^\/l\//, "/");
        send("buy", id);
      } else if (url.hostname === location.hostname && /\.pdf$/i.test(url.pathname) && url.pathname.indexOf("/downloads/") === 0) {
        send(url.pathname.indexOf("/downloads/samples/") === 0 ? "sample" : "free", url.pathname);
      }
    } catch (e) { /* ignore */ }
  }

  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", function (evt) { if (evt.button === 1) onClick(evt); }, true);
})();
