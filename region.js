/* ==========================================================================
   THE TEACHER VAULT — UK / USA EDITIONS
   ==========================================================================
   Loaded (not deferred) in the <head> of every page, so the US colour theme
   is applied before the page paints.

   How a visitor ends up in an edition:
   - First visit with no saved choice: no pop-up. The page shows straight away.
     If their country (from the tv_country cookie set by
     netlify/edge-functions/region.js) suggests the other edition, a slim banner
     offers a switch; dismissing it remembers the choice.
   - Their choice is saved in the tv_region cookie ("uk" or "us") for a year.
     Returning visitors with tv_region=us are sent from / to /us/ by the edge
     function (and by this script as a fallback).
   - Landing on a page from Google: no chooser. If the page belongs to the
     other edition, a slim banner offers a switch.
   - Every page has a UK / USA switch in the header and a link in the footer.

   To add a US version of a page, add "UK path": "US path" to US_PAGES.
   Pages in SHARED suit both editions: no banner, and they take the colours
   of the visitor's chosen edition.
   ========================================================================== */
(function () {
  "use strict";

  var COOKIE = "tv_region";
  var ONE_YEAR = 31536000;

  var US_PAGES = {
    "/": "/us/",
    "/early-years": "/us/kindergarten/",
    "/early-years/letter-sound-explorer": "/us/kindergarten/letter-sounds",
    "/early-years/beginning-sounds": "/us/kindergarten/beginning-sounds",
    "/early-years/cvc-word-builder": "/us/kindergarten/cvc-words",
    "/early-years/numbers-to-10": "/us/kindergarten/counting-to-20",
    "/early-years/pattern-detective": "/us/kindergarten/patterns",
    "/ks1": "/us/grades-1-2/",
    "/ks1/addition-subtraction": "/us/grades-1-2/addition-subtraction",
    "/ks1/number-bonds": "/us/grades-1-2/number-bonds",
    "/ks1/maths-challenge": "/us/grades-1-2/math-challenge",
    "/ks1/time-money": "/us/grades-1-2/time-money",
    "/ks1/phonics-practice": "/us/grades-1-2/phonics",
    "/ks1/common-exception-words": "/us/grades-1-2/sight-words",
    "/ks1/sentence-builder": "/us/grades-1-2/sentence-builder",
    "/ks1/reading-comprehension": "/us/grades-1-2/reading-comprehension",
    "/ks2": "/us/grades-3-5/",
    "/ks2/times-tables-challenge": "/us/grades-3-5/multiplication-facts",
    "/ks2/arithmetic-trainer": "/us/grades-3-5/arithmetic",
    "/ks2/fractions-challenge": "/us/grades-3-5/fractions",
    "/ks2/reading-comprehension": "/us/grades-3-5/reading-comprehension",
    "/ks2/inference-detective": "/us/grades-3-5/inference-detective",
    "/ks2/sentence-improver": "/us/grades-3-5/sentence-improver",
    "/ks2/spag-challenge": "/us/grades-3-5/grammar-punctuation",
    "/ks2/creative-writing-generator": "/us/grades-3-5/story-ideas",
    "/revision-apps/ks3-biology-cells-organisation": "/us/grades-6-8/biology-cells-organization",
    "/revision-apps/ks3-biology-ecosystems-interdependence": "/us/grades-6-8/biology-ecosystems",
    "/revision-apps/ks3-biology-human-body-systems": "/us/grades-6-8/biology-human-body-systems",
    "/revision-apps/ks3-biology-knowledge-organiser-quiz": "/us/grades-6-8/biology-review-quiz",
    "/revision-apps/ks3-biology-reproduction-inheritance": "/us/grades-6-8/biology-reproduction-inheritance",
    "/revision-apps/ks3-chemistry-acids-alkalis-ph": "/us/grades-6-8/chemistry-acids-bases-ph",
    "/revision-apps/ks3-chemistry-chemical-reactions": "/us/grades-6-8/chemistry-chemical-reactions",
    "/revision-apps/ks3-chemistry-earth-atmosphere-resources": "/us/grades-6-8/chemistry-earth-atmosphere-resources",
    "/revision-apps/ks3-chemistry-particles-elements-compounds-mixtures": "/us/grades-6-8/chemistry-particles-elements-compounds-mixtures",
    "/revision-apps/ks3-chemistry-periodic-table-explorer": "/us/grades-6-8/chemistry-periodic-table-explorer",
    "/revision-apps/ks3-physics-electricity": "/us/grades-6-8/physics-electricity",
    "/revision-apps/ks3-physics-energy": "/us/grades-6-8/physics-energy",
    "/revision-apps/ks3-physics-forces": "/us/grades-6-8/physics-forces-motion",
    "/revision-apps/ks3-physics-space": "/us/grades-6-8/physics-space",
    "/revision-apps/ks3-physics-waves": "/us/grades-6-8/physics-waves",
    "/revision-apps/ks3-maths-diagnostics": "/us/grades-6-8/math-diagnostic",
    "/revision-apps/ks3-maths-end-of-year-assessment": "/us/grades-6-8/math-end-of-year-assessment",
    "/revision-apps/ks3-maths-formula-methods": "/us/grades-6-8/math-formulas-methods",
    "/revision-apps/ks3-maths-problem-solving": "/us/grades-6-8/math-problem-solving",
    "/revision-apps/ks3-maths-topic-practice": "/us/grades-6-8/math-topic-practice",
    "/revision-apps/ks3-poetry-analysis-toolkit": "/us/grades-6-8/poetry-analysis-toolkit",
    "/revision-apps/ks3-reading-comprehension-practice": "/us/grades-6-8/reading-comprehension",
    "/revision-apps/ks3-shakespeare-study-pack": "/us/grades-6-8/shakespeare-study-pack",
    "/revision-apps/ks3-spag-vocabulary-trainer": "/us/grades-6-8/grammar-vocabulary-trainer",
    "/revision-apps/ks3-story-starter-generator": "/us/grades-6-8/story-starter-generator",
    "/revision-apps/ks3-history-cause-consequence": "/us/grades-6-8/history-cause-consequence",
    "/revision-apps/ks3-history-change-continuity": "/us/grades-6-8/history-change-continuity",
    "/revision-apps/ks3-history-chronology": "/us/grades-6-8/history-chronology",
    "/revision-apps/ks3-history-significance": "/us/grades-6-8/history-significance",
    "/revision-apps/ks3-history-source-analysis": "/us/grades-6-8/history-source-analysis",
    "/revision-apps/ks3-geography-coasts": "/us/grades-6-8/geography-coasts",
    "/revision-apps/ks3-geography-map-skills": "/us/grades-6-8/geography-map-skills",
    "/revision-apps/ks3-geography-population": "/us/grades-6-8/geography-population",
    "/revision-apps/ks3-geography-rivers": "/us/grades-6-8/geography-rivers",
    "/revision-apps/ks3-geography-weather": "/us/grades-6-8/geography-weather",
    "/quick-notes/macbeth": "/us/high-school/macbeth",
    "/quick-notes/romeo-and-juliet": "/us/high-school/romeo-and-juliet",
    "/quick-notes/lord-of-the-flies": "/us/high-school/lord-of-the-flies",
    "/quick-notes/animal-farm": "/us/high-school/animal-farm",
    "/quick-notes/christmas-carol": "/us/high-school/a-christmas-carol",
    "/quick-notes/jekyll-and-hyde": "/us/high-school/jekyll-and-hyde",
    "/revision-apps/gcse-maths": "/us/high-school/math",
    "/revision-apps/gcse-french": "/us/high-school/french",
    "/revision-apps/gcse-german": "/us/high-school/german",
    "/ai-explorers": "/us/ai-explorers/",
    "/ai-explorers/what-is-ai": "/us/ai-explorers/what-is-ai",
    "/ai-explorers/prompt-builder": "/us/ai-explorers/prompt-builder",
    "/ai-explorers/ai-detective": "/us/ai-explorers/ai-detective",
    "/ai-explorers/train-the-robot": "/us/ai-explorers/train-the-robot",
    "/ai-explorers/first-web-page": "/us/ai-explorers/first-web-page",
    "/ai-explorers/certificate": "/us/ai-explorers/certificate",
    "/code-quest": "/us/code-quest/",
    "/code-quest/guide-the-robot": "/us/code-quest/guide-the-robot",
    "/code-quest/put-it-in-order": "/us/code-quest/put-it-in-order",
    "/code-quest/find-the-bug": "/us/code-quest/find-the-bug",
    "/code-quest/repeat-it": "/us/code-quest/repeat-it",
    "/code-quest/choose-a-route": "/us/code-quest/choose-a-route",
    "/code-quest/computer-ai-or-person": "/us/code-quest/computer-ai-or-person",
    "/code-quest/create-and-save": "/us/code-quest/create-and-save",
    "/code-quest/teacher-overview": "/us/code-quest/teacher-overview",
    "/code-quest/certificate": "/us/code-quest/certificate",
    "/guides": "/us/guides/",
    "/guides/4-year-old-letter-sounds": "/us/guides/4-year-old-letter-sounds",
    "/guides/cvc-words-parent-guide": "/us/guides/cvc-words-parent-guide",
    "/guides/early-years-maths-games": "/us/guides/kindergarten-math-games",
    "/guides/numbers-to-20-at-home": "/us/guides/numbers-to-20-at-home",
    "/guides/help-6-year-old-reading": "/us/guides/help-6-year-old-reading",
    "/guides/ks1-maths-parent-guide": "/us/guides/grades-1-2-math-parent-guide",
    "/guides/ks2-reading-comprehension-parent-guide": "/us/guides/grades-3-5-reading-comprehension-parent-guide",
    "/guides/how-to-write-school-reports-faster": "/us/guides/how-to-write-report-card-comments-faster",
    "/guides/macbeth-key-quotes-gcse": "/us/guides/macbeth-key-quotes",
    "/cold-day-indoor-activity-pack": "/us/snow-day-indoor-activity-pack",
    "/thanksgiving-kids-table-pack": "/us/thanksgiving-kids-table-pack",
    "/christmas-countdown-planner-2026": "/us/christmas-countdown-planner-2026",
    "/screen-free-times-tables-pack": "/us/screen-free-multiplication-facts-pack",
    "/ks3-maths-gap-finder": "/us/grades-6-8-math-gap-finder",
    "/ks2-punctuation-toolkit": "/us/grades-3-5-punctuation-toolkit",
    "/upper-ks2-grammar-toolkit": "/us/grades-4-5-grammar-toolkit",
    "/pricing": "/us/pricing",
    "/school-plays": "/us/school-plays",
    "/school-plays/the-odd-sock": "/us/school-plays/the-odd-sock",
    "/school-plays/the-moon-who-was-scared-of-the-dark": "/us/school-plays/the-moon-who-was-scared-of-the-dark",
    "/school-plays/bin-day-rebellion": "/us/school-plays/trash-day-rebellion",
    "/school-plays/lost-property": "/us/school-plays/lost-and-found",
    "/school-plays/unit-7-wants-a-birthday": "/us/school-plays/unit-7-wants-a-birthday",
    "/school-plays/the-busy-inn": "/us/school-plays/the-busy-inn",
    "/school-plays/run-run-gingerbread-man": "/us/school-plays/run-run-gingerbread-man",
    "/school-plays/jack-and-the-beanstalk": "/us/school-plays/jack-and-the-beanstalk",
    "/school-plays/the-pied-piper-of-hamelin": "/us/school-plays/the-pied-piper-of-hamelin",
    "/school-plays/a-christmas-carol": "/us/school-plays/a-christmas-carol",
    "/apps": "/us/apps",
    "/student-apps": "/us/student-apps",
    "/free-resources": "/us/free-resources",
    "/faq": "/us/faq",
    "/printables": "/us/printables/",
    "/printables/early-years": "/us/printables/kindergarten",
    "/printables/ks1": "/us/printables/grades-1-2",
    "/printables/ks2": "/us/printables/grades-3-5",
    "/printables/ks3": "/us/printables/grades-6-8",
    "/printables/gcse": "/us/printables/high-school",
    "/teacher-tools": "/us/teacher-tools/",
    "/teacher-apps/challenge-me": "/us/teacher-tools/challenge-me",
    "/teacher-apps/classroom-timer": "/us/teacher-tools/classroom-timer",
    "/teacher-apps/differentiator": "/us/teacher-tools/differentiator",
    "/teacher-apps/do-now-generator": "/us/teacher-tools/do-now-generator",
    "/teacher-apps/early-finisher-generator": "/us/teacher-tools/early-finisher-generator",
    "/teacher-apps/exit-ticket-maker": "/us/teacher-tools/exit-ticket-maker",
    "/teacher-apps/feedback-fixer-lite": "/us/teacher-tools/feedback-fixer-lite",
    "/teacher-apps/group-maker": "/us/teacher-tools/group-maker",
    "/teacher-apps/ks1-morning-starter": "/us/teacher-tools/morning-warm-up",
    "/teacher-apps/learning-objective-builder": "/us/teacher-tools/learning-objective-builder",
    "/teacher-apps/lesson-planner-lite": "/us/teacher-tools/lesson-planner-lite",
    "/teacher-apps/lesson-rescue": "/us/teacher-tools/lesson-rescue",
    "/teacher-apps/mark-my-class-lite": "/us/teacher-tools/mark-my-class-lite",
    "/teacher-apps/morning-magic": "/us/teacher-tools/morning-magic",
    "/teacher-apps/next-step-generator": "/us/teacher-tools/next-step-generator",
    "/teacher-apps/phonics-activity-generator": "/us/teacher-tools/phonics-activity-generator",
    "/teacher-apps/question-ladder": "/us/teacher-tools/question-ladder",
    "/teacher-apps/random-student-picker": "/us/teacher-tools/random-student-picker",
    "/teacher-apps/reading-question-maker": "/us/teacher-tools/reading-question-maker",
    "/teacher-apps/report-writer-lite": "/us/teacher-tools/report-writer-lite",
    "/teacher-apps/retrieval-roulette": "/us/teacher-tools/retrieval-roulette",
    "/teacher-apps/rubric-generator": "/us/teacher-tools/rubric-generator",
    "/teacher-apps/seating-plan-maker": "/us/teacher-tools/seating-plan-maker",
    "/teacher-apps/sentence-starter-bank": "/us/teacher-tools/sentence-starter-bank",
    "/teacher-apps/success-criteria-builder": "/us/teacher-tools/success-criteria-builder",
    "/teacher-apps/task-twist-lite": "/us/teacher-tools/task-twist-lite",
    "/teacher-apps/teacher-todo-board": "/us/teacher-tools/teacher-todo-board",
    "/teacher-apps/traffic-lights": "/us/teacher-tools/traffic-lights",
    "/teacher-apps/vocabulary-builder": "/us/teacher-tools/vocabulary-builder",
    "/teacher-apps/word-card-maker": "/us/teacher-tools/word-card-maker",
    "/teacher-apps/writing-frame-builder": "/us/teacher-tools/writing-frame-builder",
    "/teacher-apps/www-ebi-builder": "/us/teacher-tools/www-ebi-builder",
    "/report-writer": "/us/report-writer",
    "/lesson-planner": "/us/lesson-planner",
    "/feedback-fixer": "/us/feedback-fixer",
    "/mark-my-class": "/us/mark-my-class",
    "/rubric-generator": "/us/rubric-generator",
    "/differentiator": "/us/differentiator"
  };

  var SHARED = [
    "/about", "/contact", "/privacy", "/terms", "/refunds", "/404"
  ];

  var NAMES = { uk: "UK", us: "USA" };

  var FLAGS = {
    uk: '<svg class="tv-flag" viewBox="0 0 60 30" aria-hidden="true" focusable="false"><clipPath id="tvFlagUk"><path d="M30 15h30v15zv15H0zH0V0zV0h30z"/></clipPath><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#tvFlagUk)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>',
    us: (function () {
      var s = '<svg class="tv-flag" viewBox="0 0 76 40" aria-hidden="true" focusable="false"><rect width="76" height="40" fill="#fff"/>';
      for (var i = 0; i < 13; i += 2) s += '<rect y="' + (i * 40 / 13).toFixed(2) + '" width="76" height="' + (40 / 13).toFixed(2) + '" fill="#B22234"/>';
      s += '<rect width="31" height="21.5" fill="#3C3B6E"/>';
      for (var k = 0; k < 20; k++) s += '<circle cx="' + (3 + (k % 5) * 6.2).toFixed(1) + '" cy="' + (3 + Math.floor(k / 5) * 5) + '" r="1.1" fill="#fff"/>';
      return s + '</svg>';
    })()
  };

  function readCookie(name) {
    var m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : null;
  }

  function writeCookie(name, value) {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = name + "=" + value + "; Path=/; Max-Age=" + ONE_YEAR + "; SameSite=Lax" + secure;
  }

  /* "/us", "/us/index.html" -> "/us/"; "/about.html" or "/about/" -> "/about" */
  function normalise(path) {
    path = path.replace(/\/index\.html$/, "/").replace(/\.html$/, "");
    if (path === "/us") return "/us/";
    if (path.length > 1 && path.charAt(path.length - 1) === "/" && path !== "/us/") path = path.slice(0, -1);
    return path || "/";
  }

  var path = normalise(location.pathname);
  var edition = path.indexOf("/us/") === 0 ? "us" : (SHARED.indexOf(path) !== -1 ? "shared" : "uk");

  var saved = readCookie(COOKIE);
  if (saved !== "uk" && saved !== "us") saved = null;

  var country = (readCookie("tv_country") || "").toUpperCase();
  var guessed = country === "US" ? "us" : (country === "GB" ? "uk" : null);

  var isBot = /bot|crawl|spider|slurp|facebookexternalhit|pinterest|embedly|preview|lighthouse|headless/i.test(navigator.userAgent || "");

  /* The edition this page is shown in. */
  var current = edition === "shared" ? (saved || guessed || "uk") : edition;

  /* Returning US visitor on the UK homepage (if the edge function didn't redirect). */
  if (path === "/" && saved === "us" && !isBot) {
    location.replace("/us/" + location.search + location.hash);
    return;
  }

  if (current === "us") document.documentElement.classList.add("tv-us");

  function counterpart(target) {
    if (edition === "shared") return location.pathname + location.search + location.hash;
    if (target === "us") return US_PAGES[path] || (path.indexOf("/guides/") === 0 ? "/us/guides/" : "/us/");
    for (var uk in US_PAGES) {
      if (normalise(US_PAGES[uk]) === path) return uk;
    }
    return "/";
  }

  function choose(target) {
    writeCookie(COOKIE, target);
    try { sessionStorage.removeItem("tvRegionBannerHidden"); } catch (e) {}
    var dest = counterpart(target);
    if (edition === "shared") location.reload();
    else location.href = dest;
  }

  function switchHtml() {
    var other = current === "uk" ? "us" : "uk";
    var item = function (k) {
      return '<button type="button" role="menuitemradio" aria-checked="' + (k === current) + '" data-tv-region="' + k + '">' +
        FLAGS[k] + '<span><strong>' + NAMES[k] + '</strong><small>' +
        (k === "uk" ? "EYFS to GCSE &middot; prices in &pound;" : "K&ndash;12 &middot; prices in $") + '</small></span></button>';
    };
    return '<div class="region-switch">' +
      '<button type="button" class="region-switch__toggle" aria-haspopup="true" aria-expanded="false" aria-label="Edition: ' + NAMES[current] + '. Change to ' + NAMES[other] + '">' +
        FLAGS[current] + '<span class="region-switch__name">' + NAMES[current] + '</span><span aria-hidden="true">&#9662;</span>' +
      '</button>' +
      '<div class="region-switch__menu" role="menu">' + item("uk") + item("us") + '</div>' +
    '</div>';
  }

  function footerHtml() {
    var other = current === "uk" ? "us" : "uk";
    return '<span class="region-footer">' + NAMES[current] + ' edition &middot; ' +
      '<a href="' + counterpart(other) + '" data-tv-region="' + other + '">Switch to ' + NAMES[other] + '</a></span>';
  }

  function showChooser() {
    var card = function (k, items) {
      var hi = k === guessed;
      return '<button type="button" class="region-chooser__option' + (hi ? ' is-suggested' : '') + '" data-tv-choose="' + k + '">' +
        (hi ? '<span class="region-chooser__tag">You seem to be here</span>' : '') +
        FLAGS[k] + '<span class="region-chooser__name">' + NAMES[k] + '</span>' +
        '<ul>' + items.map(function (i) { return '<li>' + i + '</li>'; }).join("") + '</ul>' +
        '<span class="region-chooser__go">Enter ' + NAMES[k] + ' site &rarr;</span></button>';
    };
    var el = document.createElement("div");
    el.className = "region-chooser";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "regionChooserTitle");
    el.innerHTML =
      '<div class="region-chooser__inner">' +
        '<img src="/images/logo.png" alt="The Teacher Vault" width="96" height="96" class="region-chooser__logo">' +
        '<h2 id="regionChooserTitle">Where are you based?</h2>' +
        '<p class="region-chooser__sub">For teachers, parents and students. We&rsquo;ll show resources for your school system. You can switch any time from the top of every page.</p>' +
        '<div class="region-chooser__options">' +
          card("uk", ["EYFS, KS1&ndash;KS4", "GCSE &amp; SATs revision", "Prices in &pound;"]) +
          card("us", ["Kindergarten to Grade 12", "Common Core aligned resources", "Prices in $"]) +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    document.documentElement.classList.add("region-chooser-open");
    var first = el.querySelector(".is-suggested") || el.querySelector("[data-tv-choose]");
    if (first) first.focus();
    el.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tv-choose]");
      if (!btn) return;
      var r = btn.getAttribute("data-tv-choose");
      writeCookie(COOKIE, r);
      if (r === "us") { location.href = "/us/"; return; }
      el.parentNode.removeChild(el);
      document.documentElement.classList.remove("region-chooser-open");
    });
  }

  function showBanner() {
    var offer = saved || guessed;
    if (!offer || offer === current || edition === "shared") return;
    try { if (sessionStorage.getItem("tvRegionBannerHidden")) return; } catch (e) {}
    var hasMatch = offer === "us" ? !!US_PAGES[path] : edition === "us";
    var text = offer === "us"
      ? (hasMatch ? "You&rsquo;re viewing the <strong>UK edition</strong>. There&rsquo;s a US version of this page."
                  : "This page is written for the <strong>UK curriculum</strong>. Looking for US resources?")
      : "You&rsquo;re viewing the <strong>US edition</strong>. Teaching in the UK?";
    var el = document.createElement("div");
    el.className = "region-banner";
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Edition");
    el.innerHTML = FLAGS[offer] + '<p>' + text + '</p>' +
      '<button type="button" class="btn btn--primary btn--sm" data-tv-region="' + offer + '">' +
        (offer === "us" ? (hasMatch ? "Switch to USA" : "Go to the USA site") : "Go to the UK site") + '</button>' +
      '<button type="button" class="btn btn--ghost btn--sm" data-tv-stay>Stay on ' + NAMES[current] + '</button>';
    var header = document.getElementById("site-header");
    if (header && header.parentNode) header.parentNode.insertBefore(el, header.nextSibling);
    else document.body.insertBefore(el, document.body.firstChild);
    el.querySelector("[data-tv-stay]").addEventListener("click", function () {
      if (!saved) writeCookie(COOKIE, current);
      else { try { sessionStorage.setItem("tvRegionBannerHidden", "1"); } catch (e) {} }
      el.parentNode.removeChild(el);
    });
  }

  document.addEventListener("click", function (e) {
    var pick = e.target.closest("[data-tv-region]");
    if (pick) {
      e.preventDefault();
      var r = pick.getAttribute("data-tv-region");
      if (r === current && edition !== "shared") {
        if (saved !== r) {
          writeCookie(COOKIE, r);
          saved = r;
          var banner = document.querySelector(".region-banner");
          if (banner) banner.parentNode.removeChild(banner);
        }
        closeMenus();
        return;
      }
      choose(r);
      return;
    }
    var toggle = e.target.closest(".region-switch__toggle");
    if (toggle) {
      var open = toggle.getAttribute("aria-expanded") !== "true";
      closeMenus();
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.parentNode.classList.toggle("is-open", open);
      return;
    }
    if (!e.target.closest(".region-switch")) closeMenus();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenus();
  });

  function closeMenus() {
    var open = document.querySelectorAll(".region-switch.is-open");
    for (var i = 0; i < open.length; i++) {
      open[i].classList.remove("is-open");
      open[i].querySelector(".region-switch__toggle").setAttribute("aria-expanded", "false");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (isBot) return;
    /* 2027 redesign: no full-screen chooser any more. Visitors always see the
       page straight away; if their country suggests the other edition, the
       slim banner offers a switch, and the header selector is always there.
       showChooser() is kept below in case it is ever wanted again. */
    showBanner();
  });

  window.TVRegion = {
    current: current,
    edition: edition,
    homeHref: current === "us" ? "/us/" : "/",
    switchHtml: switchHtml,
    footerHtml: footerHtml
  };
})();

/* Load the cookie-choice / Sovrn Commerce script on every page. */
(function () {
  var c = document.createElement("script");
  c.src = "/consent.js";
  c.defer = true;
  (document.head || document.documentElement).appendChild(c);
})();
