/* ==========================================================================
   THE TEACHER VAULT — AFFILIATE RECOMMENDATIONS (UK + USA)
   ==========================================================================
   One file, loaded with <script defer src="/affiliate.js"> on selected pages.
   Pages that want a block contain:
     <div data-tv-affiliate="teacher-toolkit"></div>
   Topics: teacher-toolkit | early-years | primary-revision | exam-revision | home-learning
   The edition is picked from the URL: /us/... = USA, everything else = UK.

   Amazon links are PLAIN links (no Amazon tag). When the visitor has accepted
   affiliate cookies, the Sovrn Commerce script (consent.js) turns them into
   affiliate links through John's Sovrn account. If the visitor rejects, the
   links still work as ordinary Amazon links. Blocks always show.

   ========================================================================== */
(function () {
  "use strict";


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
      disclosure: "Affiliate links: these links go to Amazon through our affiliate partners. If you buy through them, The Teacher Vault may earn a small commission at no extra cost to you.",
      link: "View on Amazon UK"
    },
    us: {
      title: "Recommended classroom and study picks",
      ad: "Ad",
      disclosure: "Disclosure: these are affiliate links to Amazon through our affiliate partners. If you buy through them, The Teacher Vault may earn a commission at no extra cost to you.",
      link: "View on Amazon"
    }
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var region = /^\/us(\/|$)/.test(location.pathname) ? "us" : "uk";


  /* Solid, high-contrast buttons for the pick links */
  function addPickStyles() {
    if (document.getElementById("tv-pick-style")) return;
    var st = document.createElement("style");
    st.id = "tv-pick-style";
    st.textContent =
      ".tv-pick-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:12px 20px;" +
      "background:var(--board-green,#1e3a30)!important;color:#fff!important;border:2px solid var(--board-green,#1e3a30)!important;" +
      "border-radius:10px;font-weight:700;font-size:1rem;text-decoration:none!important;box-shadow:0 3px 10px rgba(0,0,0,.18)}" +
      ".tv-pick-btn:hover{background:var(--gold,#c9a24b)!important;border-color:var(--gold,#c9a24b)!important;color:var(--ink,#23291f)!important}" +
      ".tv-pick-btn:focus-visible{outline:3px solid var(--gold-dark,#a8842f);outline-offset:3px}" +
      "@media (max-width:420px){.tv-pick-btn{width:100%}}";
    document.head.appendChild(st);
  }

  function render(el) {
    addPickStyles();
    var topic = el.getAttribute("data-tv-affiliate") || "teacher-toolkit";
    var items = (ITEMS[region][topic] || ITEMS[region]["teacher-toolkit"]);
    var t = TEXT[region];
    var cards = items.map(function (it) {
      var url = HOST[region] + "/s?k=" + encodeURIComponent(it[2]).replace(/%20/g, "+");
      return '<div class="panel" style="background:#fff;border-color:rgba(20,36,29,0.08);">' +
        "<h3 style=\"margin-bottom:10px;\">" + esc(it[0]) + "</h3>" +
        "<p style=\"margin-bottom:16px;\">" + esc(it[1]) + "</p>" +
        '<a href="' + esc(url) + '" class="btn btn--primary tv-pick-btn" target="_blank" rel="sponsored nofollow noopener">' + esc(t.link) + "</a></div>";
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

})();
