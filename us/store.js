/* The Teacher Vault USA store settings.
   Paste each product's USD Gumroad link between the quotes. While a link is empty,
   its Buy button shows "Coming soon" and points to the newsletter instead. */
window.TV_US_STORE = {
  "report-writer-pro": { price: "5.99", url: "https://teachervault.gumroad.com/l/us-report-writer-pro" },
  "lesson-planner-pro": { price: "5.99", url: "https://teachervault.gumroad.com/l/us-lesson-planner-pro" },
  "mark-my-class-pro": { price: "5.99", url: "https://teachervault.gumroad.com/l/us-mark-my-class-pro" },
  "feedback-fixer-pro": { price: "3.99", url: "https://teachervault.gumroad.com/l/us-feedback-fixer-pro" },
  "rubric-generator-pro": { price: "3.99", url: "https://teachervault.gumroad.com/l/us-rubric-generator-pro" },
  "task-twist-pro": { price: "3.99", url: "https://teachervault.gumroad.com/l/us-task-twist-pro" },
  "snow-day-indoor-activity-pack": { price: "5.99", url: "https://teachervault.gumroad.com/l/us-snow-day-pack" },
  "thanksgiving-kids-table-pack": { price: "6.99", url: "https://teachervault.gumroad.com/l/us-thanksgiving-kids-table" },
  "christmas-countdown-planner-2026": { price: "6.99", url: "https://teachervault.gumroad.com/l/us-christmas-countdown-2026" },
  "screen-free-multiplication-facts-pack": { price: "3.99", url: "https://teachervault.gumroad.com/l/us-multiplication-facts" },
  "grades-6-8-math-gap-finder": { price: "3.99", url: "https://teachervault.gumroad.com/l/us-grades-6-8-math-gap" },
  "grades-3-5-punctuation-toolkit": { price: "5.99", url: "https://teachervault.gumroad.com/l/us-grades-3-5-punctuation" },
  "grades-4-5-grammar-toolkit": { price: "11.99", url: "https://teachervault.gumroad.com/l/us-grades-4-5-grammar" },
  "the-odd-sock-us": { price: "9.99", url: "" },
  "the-moon-who-was-scared-of-the-dark-us": { price: "9.99", url: "https://teachervault.gumroad.com/l/the-moon-who-was-scared-of-the-dark-us" },
  "trash-day-rebellion-us": { price: "9.99", url: "" },
  "lost-and-found-us": { price: "9.99", url: "" },
  "unit-7-wants-a-birthday-us": { price: "9.99", url: "" },
  "the-busy-inn-us": { price: "9.99", url: "https://teachervault.gumroad.com/l/the-busy-inn-us" },
  "run-run-gingerbread-man-us": { price: "9.99", url: "" },
  "jack-and-the-beanstalk-us": { price: "9.99", url: "" },
  "the-pied-piper-of-hamelin-us": { price: "9.99", url: "" },
  "a-christmas-carol-us": { price: "9.99", url: "https://teachervault.gumroad.com/l/a-christmas-carol-us" },
  "all-5-original-plays-bundle-us": { price: "34.99", url: "" },
  "grade-3-winter-math-review": { price: "2.75", url: "https://teachervault.gumroad.com/l/grade-3-winter-math-review" }

};
(function () {
  var NEWS = "https://theteachervault.beehiiv.com/subscribe?utm_source=theteachervault&utm_medium=website&utm_campaign=us_store_coming_soon";
  function wire() {
    document.querySelectorAll("[data-us-product]").forEach(function (a) {
      var p = window.TV_US_STORE[a.getAttribute("data-us-product")];
      if (!p) return;
      var label = a.getAttribute("data-label");
      if (p.url) {
        a.href = p.url; a.target = "_blank"; a.rel = "noopener";
        a.textContent = (label || "Buy now") + " — $" + p.price;
      } else {
        a.href = NEWS; a.target = "_blank"; a.rel = "noopener";
        a.textContent = label ? label + " — coming soon" : "Coming soon — get notified";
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
