/* ==========================================================================
   THE TEACHER VAULT — AFFILIATE RECOMMENDATIONS (UK + USA)
   ==========================================================================
   One file, loaded with <script defer src="/affiliate.js"> on selected pages.
   Pages that want a block contain:
     <div data-tv-affiliate="teacher-toolkit"></div>
   Topics: teacher-toolkit | early-years | primary-revision | exam-revision | home-learning
   The edition is picked from the URL: /us/... = USA, everything else = UK.

   SAFE BY DEFAULT: while a tracking ID below still contains "YOUR", that
   edition's block is NOT shown and nothing is sent anywhere.

   TO GO LIVE (John):
   1. Amazon Associates UK (affiliate-program.amazon.co.uk) -> put your UK tracking ID in AMAZON_TAG.uk  (ends -21)
   2. Amazon Associates US (affiliate-program.amazon.com)   -> put your US tracking ID in AMAZON_TAG.us  (ends -20)
   3. Optional: Sovrn Commerce key in SOVRN_KEY (see note at the bottom).
   ========================================================================== */
(function () {
  "use strict";

  var AMAZON_TAG = { uk: "YOUR-UK-TAG-21", us: "YOUR-US-TAG-20" };
  var SOVRN_KEY = ""; // e.g. "0123456789abcdef0123456789abcdef" from Sovrn Commerce > Settings > the "<>" icon

  var HOST = { uk: "https://www.amazon.co.uk", us: "https://www.amazon.com" };

  // Search-result links, so nothing breaks if a product goes out of stock.
  // Format: [label, what it is, Amazon search words]
  var ITEMS = {
    uk: {
      "teacher-toolkit": [
        ["A4 laminator and pouches", "Laminate wall displays, task cards and resources so they last.", "a4 laminator pouches"],
        ["Teacher planner (academic year)", "Mid-year to July planners with lesson and week-to-view pages.", "teacher planner academic year"],
        ["Whiteboard pens and mini whiteboards", "Class sets for quick whole-class checks.", "class set mini whiteboards pens"],
        ["Marking stamps and stickers", "Quick, cheerful marking and reward stamps.", "teacher marking stamps stickers"]
      ],
      "early-years": [
        ["Phonics reading books", "Decodable books for early readers.", "phonics decodable reading books"],
        ["Magnetic letters", "Hands-on letter and sound play.", "magnetic letters lowercase"],
        ["Counting and number resources", "Counters, number lines and ten frames.", "counting counters number line early years"],
        ["Play dough tools", "Fine-motor skills practice.", "play dough tools set"]
      ],
      "primary-revision": [
        ["KS2 SATs revision guides and workbooks", "Maths, reading and SPaG practice.", "ks2 sats revision workbook"],
        ["Times tables practice books", "For the Year 4 Multiplication Tables Check.", "times tables practice book"],
        ["KS1 workbooks", "Reading, writing and maths for Years 1–2.", "ks1 workbook"],
        ["Reading books for 7–11s", "Keep reading going at home.", "children books age 7-11"]
      ],
      "exam-revision": [
        ["GCSE English revision guides", "Set text guides and revision flashcards.", "gcse english revision guide"],
        ["GCSE revision flashcards", "Highlighters, index cards and flashcards.", "revision flashcards highlighters"],
        ["Set text copies", "Macbeth, An Inspector Calls, A Christmas Carol.", "gcse set texts english literature"],
        ["Desk lamp and study essentials", "A good revision space.", "desk lamp study"]
      ],
      "home-learning": [
        ["Children's workbooks", "Maths, reading and writing at home.", "primary school workbooks"],
        ["Educational games", "Learning through play.", "educational games for kids"],
        ["Kids' book bundles", "Great read-aloud picks.", "childrens book bundle"],
        ["Audible free trial", "Audiobooks for car journeys.", "audible"]
      ]
    },
    us: {
      "teacher-toolkit": [
        ["Thermal laminator and pouches", "Make displays, centers and task cards last.", "thermal laminator pouches"],
        ["Teacher planner (academic year)", "July–June planners with weekly lesson pages.", "teacher planner lesson plan book"],
        ["Dry-erase markers and lap boards", "Class sets for quick whole-class checks.", "dry erase lap boards markers class set"],
        ["Teacher stamps and stickers", "Quick, cheerful grading and reward stamps.", "teacher grading stamps stickers"]
      ],
      "early-years": [
        ["Decodable readers", "Phonics-based books for new readers.", "decodable readers kindergarten"],
        ["Magnetic letters", "Hands-on letter and sound play.", "magnetic letters lowercase"],
        ["Counting and number manipulatives", "Counters, ten frames, number lines.", "math manipulatives kindergarten counters"],
        ["Play dough tools", "Fine-motor skills practice.", "play dough tools set"]
      ],
      "primary-revision": [
        ["Grade 3–5 math and reading workbooks", "Skill practice at home.", "grade 4 workbook math reading"],
        ["Multiplication facts practice", "Flash cards and practice books.", "multiplication flash cards"],
        ["Grade 1–2 workbooks", "Reading, writing and math.", "grade 1 2 workbook"],
        ["Chapter books for ages 7–11", "Keep reading going at home.", "chapter books ages 7-11"]
      ],
      "exam-revision": [
        ["SAT and ACT prep books", "Official guides and practice tests.", "sat act prep book"],
        ["High-school literature study guides", "Macbeth, Romeo and Juliet, Lord of the Flies.", "high school literature study guide"],
        ["Flash cards and highlighters", "Review essentials.", "index cards highlighters study"],
        ["Desk lamp and study essentials", "A good study space.", "desk lamp study"]
      ],
      "home-learning": [
        ["Children's workbooks", "Math, reading and writing at home.", "elementary school workbooks"],
        ["Educational games", "Learning through play.", "educational games for kids"],
        ["Kids' book bundles", "Great read-aloud picks.", "childrens book bundle"],
        ["Audible free trial", "Audiobooks for car rides.", "audible"]
      ]
    }
  };

  var TEXT = {
    uk: {
      title: "Recommended classroom and revision picks",
      ad: "Ad",
      disclosure: "Affiliate links: if you buy through these links The Teacher Vault may earn a small commission at no extra cost to you. As an Amazon Associate we earn from qualifying purchases.",
      link: "View on Amazon UK"
    },
    us: {
      title: "Recommended classroom and study picks",
      ad: "Ad",
      disclosure: "Disclosure: these are affiliate links. If you buy through them The Teacher Vault may earn a commission at no extra cost to you. As an Amazon Associate we earn from qualifying purchases.",
      link: "View on Amazon"
    }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function live(tag) { return tag && tag.indexOf("YOUR") === -1; }
  var region = /^\/us(\/|$)/.test(location.pathname) ? "us" : "uk";

  function render(el) {
    var tag = AMAZON_TAG[region];
    if (!live(tag)) return; // not configured yet: show nothing
    var topic = el.getAttribute("data-tv-affiliate") || "teacher-toolkit";
    var items = (ITEMS[region][topic] || ITEMS[region]["teacher-toolkit"]);
    var t = TEXT[region];
    var cards = items.map(function (it) {
      var url = HOST[region] + "/s?k=" + encodeURIComponent(it[2]).replace(/%20/g, "+") + "&tag=" + encodeURIComponent(tag);
      return '<div class="panel" style="background:#fff;border-color:rgba(20,36,29,0.08);">' +
        "<h3 style=\"margin-bottom:10px;\">" + esc(it[0]) + "</h3>" +
        "<p style=\"margin-bottom:16px;\">" + esc(it[1]) + "</p>" +
        '<a href="' + esc(url) + '" class="btn btn--ghost btn--sm" target="_blank" rel="sponsored nofollow noopener">' + esc(t.link) + "</a></div>";
    }).join("");
    el.innerHTML =
      '<section class="section paper-section"><div class="container">' +
      '<div class="section-head"><h2>' + esc(t.title) + "</h2>" +
      '<p class="lede"><strong>' + esc(t.ad) + " · </strong>" + esc(t.disclosure) + "</p></div>" +
      '<div class="split-panel split-panel--3col">' + cards + "</div></div></section>";
  }

  function init() {
    var els = document.querySelectorAll("[data-tv-affiliate]");
    for (var i = 0; i < els.length; i++) render(els[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

  /* SOVRN COMMERCE (optional, off until SOVRN_KEY is set).
     It auto-converts ordinary links to supported merchants into affiliate links.
     It is a third-party script that sets cookies, so only switch it on after the
     privacy page/cookie notice has been updated (see AFFILIATE-SETUP.md). */
  if (SOVRN_KEY) {
    window.vglnk = { key: SOVRN_KEY };
    var s = document.createElement("script");
    s.async = true; s.src = "//cdn.viglink.com/api/vglnk.js";
    document.head.appendChild(s);
  }
})();
