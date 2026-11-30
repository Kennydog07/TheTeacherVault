/* The Teacher Vault USA store settings.
   Paste each product's USD Gumroad link between the quotes. While a link is empty,
   its Buy button shows "Coming soon" and points to the newsletter instead. */
window.TV_US_STORE = {
  "snow-day-indoor-activity-pack": { price: "5.99", url: "" },
  "thanksgiving-kids-table-pack": { price: "6.99", url: "" },
  "christmas-countdown-planner-2026": { price: "6.99", url: "" },
  "screen-free-multiplication-facts-pack": { price: "3.99", url: "" },
  "grades-6-8-math-gap-finder": { price: "3.99", url: "" },
  "grades-3-5-punctuation-toolkit": { price: "6.99", url: "" },
  "grades-4-5-grammar-toolkit": { price: "11.99", url: "" }
};
(function () {
  var NEWS = "https://theteachervault.beehiiv.com/subscribe?utm_source=theteachervault&utm_medium=website&utm_campaign=us_store_coming_soon";
  function wire() {
    document.querySelectorAll("[data-us-product]").forEach(function (a) {
      var p = window.TV_US_STORE[a.getAttribute("data-us-product")];
      if (!p) return;
      if (p.url) {
        a.href = p.url; a.target = "_blank"; a.rel = "noopener";
        a.textContent = "Buy now — $" + p.price;
      } else {
        a.href = NEWS; a.target = "_blank"; a.rel = "noopener";
        a.textContent = "Coming soon — get notified";
        a.classList.add("is-coming-soon");
      }
    });
    document.querySelectorAll("[data-us-price]").forEach(function (el) {
      var p = window.TV_US_STORE[el.getAttribute("data-us-price")];
      if (p) el.textContent = "$" + p.price;
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
})();
