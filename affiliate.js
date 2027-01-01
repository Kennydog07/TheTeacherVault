/* ==========================================================================
   THE TEACHER VAULT — TEACHER SHOP PICKS (UK + USA)
   ==========================================================================
   Loaded with <script defer src="/affiliate.js"> on selected pages.
   Pages that want a block contain:
     <div data-tv-affiliate="teacher-toolkit"></div>
   Topics: teacher-toolkit | early-years | primary-revision | exam-revision | home-learning
   The edition is picked from the URL: /us/... = USA, everything else = UK.

   Product pages, prices and images were taken from each retailer's own page
   on 1 January 2027. Every link was checked with Sovrn's Link Check API.
   Links are PLAIN retailer links. When the visitor has accepted affiliate
   cookies, Sovrn Commerce (consent.js) turns them into affiliate links.
   If the visitor rejects, they still work as ordinary links.
   Product images are served from this site, so viewing the cards does not
   contact another retailer.
   ========================================================================== */
(function () {
  "use strict";

  var PRODUCTS = {
  "uk": {
    "teacher-toolkit": [
      {
        "name": "Cathedral Black A4 Automatic Laminator",
        "merchant": "Hobbycraft",
        "url": "https://www.hobbycraft.co.uk/cathedral-black-a4-automatic-laminator/6511911000.html",
        "image": "/images/teacher-shop/uk-d3f68ade0d.webp",
        "price": "£26.00"
      },
      {
        "name": "Whiteboard Markers 10 Pack",
        "merchant": "Hobbycraft",
        "url": "https://www.hobbycraft.co.uk/whiteboard-markers-10-pack/6423731000.html",
        "image": "/images/teacher-shop/uk-9d4f3616b1.webp",
        "price": "£5.50"
      },
      {
        "name": "Magnetic Whiteboard 30cm x 40cm",
        "merchant": "Hobbycraft",
        "url": "https://www.hobbycraft.co.uk/magnetic-whiteboard-30cm-x-40cm/5685741001.html",
        "image": "/images/teacher-shop/uk-b8395dae81.webp",
        "price": "£7.50"
      },
      {
        "name": "Desktop Planning Pad Set 3 Pack",
        "merchant": "Hobbycraft",
        "url": "https://www.hobbycraft.co.uk/desktop-planning-pad-set-3-pack/6700871000.html",
        "image": "/images/teacher-shop/uk-624c9878e0.webp",
        "price": "£8.50"
      }
    ],
    "early-years": [
      {
        "name": "Magnetic Phonics with Words and Pictures",
        "merchant": "Hobbycraft",
        "url": "https://www.hobbycraft.co.uk/magnetic-phonics-with-words-and-pictures/6489791000.html",
        "image": "/images/teacher-shop/uk-c96dfa59f9.webp",
        "price": "£12.00"
      },
      {
        "name": "PlayWorks Time To Learn Beginner Maths Counting Set",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/educational-toys/playworks-time-to-learn-beginner-maths-counting-set/5052089407923.html",
        "image": "/images/teacher-shop/uk-7bf0daa80e.webp",
        "price": "£4.00"
      },
      {
        "name": "Alphablocks: Stick, Play and Learn",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/sticker-books/alphablocks-stick-play-and-learn/9781802630732.html",
        "image": "/images/teacher-shop/uk-aa588a0690.webp",
        "price": "£5.00"
      },
      {
        "name": "Alphablocks: T Gets Stuck",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/picture-books/alphablocks-t-gets-stuck/9781836890201.html",
        "image": "/images/teacher-shop/uk-6d7f08d75d.webp",
        "price": "£2.00"
      }
    ],
    "primary-revision": [
      {
        "name": "Times Tables Ages 7-11",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/key-stage-2-books/times-tables-ages-7-11/9780008134402.html",
        "image": "/images/teacher-shop/uk-f1974b0839.webp",
        "price": "£2.00"
      },
      {
        "name": "Times Tables Workbook Ages 5-7",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/key-stage-1-books/times-tables-workbook-ages-5-7/9780008134396.html",
        "image": "/images/teacher-shop/uk-2c4cfdaf07.webp",
        "price": "£2.00"
      },
      {
        "name": "Spelling Ages 5-6",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/key-stage-1-books/spelling-ages-5-6/9780008134365.html",
        "image": "/images/teacher-shop/uk-78061cf7b9.webp",
        "price": "£2.00"
      },
      {
        "name": "Letts Maths and English: Age 6-7",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/key-stage-1-books/letts-maths-and-english-age-6-7/9780007949069.html",
        "image": "/images/teacher-shop/uk-e5ccfe73ad.webp",
        "price": "£5.00"
      }
    ],
    "exam-revision": [
      {
        "name": "Macbeth: York Notes GCSE English Literature Study Guide",
        "merchant": "AbeBooks",
        "url": "https://www.abebooks.co.uk/9781447982203/Macbeth-York-Notes-GCSE-English-1447982207/plp",
        "image": "/images/teacher-shop/uk-3056dc647e.webp",
        "price": null
      },
      {
        "name": "A Christmas Carol: York Notes GCSE English Literature Study Guide",
        "merchant": "AbeBooks",
        "url": "https://www.abebooks.co.uk/9781447982128/Christmas-Carol-York-Notes-GCSE-1447982126/plp",
        "image": "/images/teacher-shop/uk-3bf49fc3f5.webp",
        "price": null
      },
      {
        "name": "A Christmas Carol by Charles Dickens",
        "merchant": "AbeBooks",
        "url": "https://www.abebooks.co.uk/9780486451244/Christmas-Carol-Dickens-Charles-0486451240/plp",
        "image": "/images/teacher-shop/uk-c7b67a9c5d.webp",
        "price": null
      },
      {
        "name": "Works Essentials Wiro Revision Cards: Pack of 75",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/school-stationery-supplies/works-essentials-wiro-revision-cards-pack-of-75/5052089407022.html",
        "image": "/images/teacher-shop/uk-7b41ea730b.webp",
        "price": "£1.50"
      }
    ],
    "home-learning": [
      {
        "name": "Glow in the Dark Solar System Kit",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/educational-toys/glow-in-the-dark-solar-system-kit/9781836535782.html",
        "image": "/images/teacher-shop/uk-0c39227cbd.webp",
        "price": "£3.50"
      },
      {
        "name": "Make Your Own Bouncy Balls",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/craft-activities-for-kids/make-your-own-bouncy-balls%C2%A0/6974625309524.html",
        "image": "/images/teacher-shop/uk-3f0646dae0.webp",
        "price": "£7.00"
      },
      {
        "name": "PlayWorks Time to Learn Balancing Scales: Lion",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/educational-toys/playworks-time-to-learn-balancing-scales-lion/5052089407886.html",
        "image": "/images/teacher-shop/uk-b344c5683e.webp",
        "price": "£10.00"
      },
      {
        "name": "Detective Games for Clever Kids",
        "merchant": "The Works",
        "url": "https://www.theworks.co.uk/p/activity-books/detective-games-for-clever-kids/9781837250912.html",
        "image": "/images/teacher-shop/uk-59c1662af4.webp",
        "price": "£2.00"
      }
    ]
  },
  "us": {
    "teacher-toolkit": [
      {
        "name": "Really Good Stuff Boho Teacher Planner",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/school-supplies/classroom-tools/calendars-planners-schedules/really-good-stuff-boho-teacher-planner/p/s1337242",
        "image": "/images/teacher-shop/us-d1a9dc6d4e.webp",
        "price": "$16.99"
      },
      {
        "name": "Fuchsia Snap-In Vegan Leather Teacher Lesson Planner",
        "merchant": "Erin Condren",
        "url": "https://www.erincondren.com/fuchsia-snapin-vegan-leather-teacher-lesson-planner",
        "image": "/images/teacher-shop/us-7ac0cff377.webp",
        "price": "$51.60"
      },
      {
        "name": "Expo Chisel Tip Dry Erase Markers - Set of 12 Colors",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/arts-crafts/crayons-markers-chalk/markers-dabber-markers/expo-chisel-tip-dry-erase-markers---set-of-12-colors/p/32091",
        "image": "/images/teacher-shop/us-024d734961.webp",
        "price": "$27.49"
      },
      {
        "name": "Really Good Stuff Teacher Stamps - Set of 8 Self-Inking Stamps",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/school-supplies/classroom-tools/incentive-supplies-rewards-stickers/really-good-stuff-teacher-stamps---set-of-8-self-inking-stamps/p/s1469896",
        "image": "/images/teacher-shop/us-7b38efa267.webp",
        "price": "$12.99"
      }
    ],
    "early-years": [
      {
        "name": "Excellerations Jumbo Magnetic Letters - 80 Pieces",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/language-literacy/letters-numbers/excellerations-jumbo-magnetic-letters---80-pieces/p/2273",
        "image": "/images/teacher-shop/us-990797b67a.webp",
        "price": "$47.99"
      },
      {
        "name": "Excellerations Weighted Counting Bears - 96 Pieces",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/mathematics/numbers-counting-operations/excellerations-weighted-counting-bears---96-pieces/p/16247",
        "image": "/images/teacher-shop/us-b499d47689.webp",
        "price": "$34.99"
      },
      {
        "name": "Colorations Wheat & Gluten Free Classic Dough - 8 Colors, 2oz each",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/arts-crafts/dough-clay/dough-foam-dough/colorations-wheat-gluten-free-classic-dough---8-colors--2oz-each-/p/s1228486",
        "image": "/images/teacher-shop/us-00387636bf.webp",
        "price": "$12.99"
      },
      {
        "name": "Really Good Stuff Reading Skills: Grade K - Sight Words",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/solution-kits-resources/curriculum-solution-kits/really-good-stuff-reading-skills--grade-k---sight-words/p/s955190",
        "image": "/images/teacher-shop/us-abc5bd4824.webp",
        "price": "$32.99"
      }
    ],
    "primary-revision": [
      {
        "name": "Multiplication 0-12 Flash Cards - 94 Flash Cards",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/mathematics/fractions-advanced-math/multiplication-0-12-flash-cards---94-flash-cards/p/s816038",
        "image": "/images/teacher-shop/us-a1d62bf534.webp",
        "price": "$10.99"
      },
      {
        "name": "Square It Up - Multiplication Game",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/mathematics/fractions-advanced-math/square-it-up----multiplication-game/p/s1414020",
        "image": "/images/teacher-shop/us-174a2707a8.webp",
        "price": "$21.99"
      },
      {
        "name": "Reading Comprehension Guided Reading Question Wands - 30 wands",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/language-literacy/language-centers-card-sets/reading-comprehension-guided-reading-question-wands---30-wands/p/s815168",
        "image": "/images/teacher-shop/us-0cf82579d6.webp",
        "price": "$27.99"
      },
      {
        "name": "Math Flash Cards - Counting 0-20, Addition & Subtraction - 3 deck set",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/mathematics/numbers-counting-operations/math-flash-cards---counting-0-20-addition-subtraction---3-deck-set/p/s1678983",
        "image": "/images/teacher-shop/us-29ba73a3cc.webp",
        "price": "$19.99"
      }
    ],
    "exam-revision": [
      {
        "name": "Macbeth by Shakespeare",
        "merchant": "Barnes & Noble",
        "url": "https://www.barnesandnoble.com/w/macbeth-by-shakespeare-william-shakespeare/1111938375",
        "image": "/images/teacher-shop/us-d84b3dd7ee.webp",
        "price": null
      },
      {
        "name": "Romeo and Juliet by William Shakespeare",
        "merchant": "Barnes & Noble",
        "url": "https://www.barnesandnoble.com/w/romeo-and-juliet-william-shakespeare/1100067715",
        "image": "/images/teacher-shop/us-8516f7bef4.webp",
        "price": null
      },
      {
        "name": "Animal Farm by George Orwell",
        "merchant": "Barnes & Noble",
        "url": "https://www.barnesandnoble.com/w/animal-farm-george-orwell/1140212198",
        "image": "/images/teacher-shop/us-384c163520.webp",
        "price": null
      },
      {
        "name": "Princeton Review SAT Prep, 2027",
        "merchant": "Barnes & Noble",
        "url": "https://www.barnesandnoble.com/w/princeton-review-sat-prep-2027-the-princeton-review/1148300181",
        "image": "/images/teacher-shop/us-1457ad9f86.webp",
        "price": null
      }
    ],
    "home-learning": [
      {
        "name": "Number Bingo - 4 boards 24 cards",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/mathematics/numbers-counting-operations/number-bingo---4-boards-24-cards/p/s1843962",
        "image": "/images/teacher-shop/us-9472e955e2.webp",
        "price": "$9.99"
      },
      {
        "name": "Build a Volcano Science Education Kit",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/science/steve-spangler-science/build-a-volcano-science-education-kit/p/s954741",
        "image": "/images/teacher-shop/us-57afec67f2.webp",
        "price": "$19.99"
      },
      {
        "name": "Excellerations Phonics Spelling Game",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/language-literacy/language-centers-card-sets/excellerations-phonics-spelling-game/p/2842",
        "image": "/images/teacher-shop/us-d71963e0ee.webp",
        "price": "$44.99"
      },
      {
        "name": "National Geographic Break Your Own Geode - 5 Pieces",
        "merchant": "Discount School Supply",
        "url": "https://www.discountschoolsupply.com/stem-curriculum/science/steve-spangler-science/national-geographic-break-your-own-geode---5-pieces/p/s1076594",
        "image": "/images/teacher-shop/us-1152866e0d.webp",
        "price": "$37.99"
      }
    ]
  }
};

  var TEXT = {
    uk: {
      title: "Teacher shop picks",
      disclosure: "Affiliate links: these links go to other shops through our affiliate partners. If you buy through them, The Teacher Vault may earn a small commission at no extra cost to you.",
      price: "Prices as shown by each retailer on 1 January 2027. Prices and availability may change; check the retailer's website for the current price."
    },
    us: {
      title: "Teacher shop picks",
      disclosure: "Disclosure: these are affiliate links to other stores through our affiliate partners. If you buy through them, The Teacher Vault may earn a commission at no extra cost to you.",
      price: "Prices as shown by each retailer on January 1, 2027. Prices and availability may change; check the retailer's website for the current price."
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
    st.textContent +=
      ".tv-shop-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}" +
      ".tv-shop-card{min-width:0;display:flex;flex-direction:column;background:#fff;color:#23291f;border:1px solid rgba(20,36,29,.14);border-radius:14px;padding:14px;box-sizing:border-box;box-shadow:0 3px 12px rgba(0,0,0,.06)}" +
      ".tv-shop-img{width:100%;aspect-ratio:1/1;background:#fff;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:8px;margin-bottom:12px}" +
      ".tv-shop-img img{width:100%;height:100%;object-fit:contain;display:block}" +
      ".tv-shop-card .tv-shop-merchant{font-size:.85rem;font-weight:700;color:#4a5248;margin:0 0 6px;line-height:1.3}" +
      ".tv-shop-card h3{font-size:1.05rem;line-height:1.3;color:#23291f;margin:0 0 10px;overflow-wrap:anywhere;letter-spacing:0}" +
      ".tv-shop-card .tv-shop-price{font-size:1.15rem;font-weight:700;color:#23291f;margin:auto 0 12px}" +
      ".tv-shop-card .tv-shop-spacer{flex:1 1 auto}" +
      ".tv-shop-card .tv-pick-btn{width:100%;box-sizing:border-box;text-align:center;line-height:1.25;padding:10px 10px;font-size:.95rem;overflow-wrap:anywhere}" +
      "#tv-shop .tv-shop-note,#tv-shop.tv-shop .tv-shop-note,.tv-shop .tv-shop-note{font-size:.9rem;margin:16px 0 0}" +
      "@media (max-width:1000px){.tv-shop-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
      ".tv-shop-card .tv-pick-btn{white-space:normal}" +
      "@media (max-width:480px){" +
      ".tv-shop-grid{grid-template-columns:minmax(0,1fr);gap:12px}" +
      ".tv-shop-card{display:grid;grid-template-columns:108px minmax(0,1fr);column-gap:12px;padding:10px;align-content:start}" +
      ".tv-shop-img{grid-column:1;grid-row:1 / span 3;margin:0;align-self:center}" +
      ".tv-shop-card .tv-shop-merchant{grid-column:2;grid-row:1;align-self:end}" +
      ".tv-shop-card h3{grid-column:2;grid-row:2;margin:0 0 6px}" +
      ".tv-shop-card .tv-shop-spacer{display:none}" +
      ".tv-shop-card .tv-shop-price{grid-column:2;grid-row:3;margin:0;align-self:start}" +
      ".tv-shop-card .tv-pick-btn{grid-column:1 / -1;grid-row:4;margin-top:10px}" +
      "}";
    document.head.appendChild(st);
  }

  function render(el) {
    addPickStyles();
    var topic = el.getAttribute("data-tv-affiliate") || "teacher-toolkit";
    var items = (PRODUCTS[region][topic] || PRODUCTS[region]["teacher-toolkit"]);
    var t = TEXT[region];
    var cards = items.map(function (it) {
      var img = '<img src="' + esc(it.image) + '" alt="' + esc(it.name) + '" width="480" height="480" loading="lazy" decoding="async">';
      return '<div class="tv-shop-card">' +
        '<a class="tv-shop-img" href="' + esc(it.url) + '" target="_blank" rel="sponsored nofollow noopener" tabindex="-1" aria-hidden="true">' + img.replace('alt="' + esc(it.name) + '"', 'alt=""') + '</a>' +
        '<p class="tv-shop-merchant">' + esc(it.merchant) + "</p>" +
        "<h3>" + esc(it.name) + "</h3>" +
        '<div class="tv-shop-spacer"></div>' +
        (it.price ? '<p class="tv-shop-price">' + esc(it.price) + "</p>" : "") +
        '<a href="' + esc(it.url) + '" class="btn btn--primary tv-pick-btn" target="_blank" rel="sponsored nofollow noopener" aria-label="' + esc("View " + it.name + " at " + it.merchant + " (opens in a new tab)") + '">View at ' + esc(it.merchant) + "</a></div>";
    }).join("");
    var note = items.some(function (it) { return it.price; }) ? '<p class="tv-shop-note">' + esc(t.price) + "</p>" : "";
    el.innerHTML =
      '<section class="section paper-section tv-shop"><div class="container">' +
      '<div class="section-head"><h2>' + esc(t.title) + "</h2>" +
      '<p class="lede"><strong>Ad · </strong>' + esc(t.disclosure) + "</p></div>" +
      '<div class="tv-shop-grid">' + cards + "</div>" + note + "</div></section>";
  }

  function init() {
    var els = document.querySelectorAll("[data-tv-affiliate]");
    for (var i = 0; i < els.length; i++) render(els[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();

})();
