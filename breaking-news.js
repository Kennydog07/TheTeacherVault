/* ==========================================================================
   THE TEACHER VAULT — HOMEPAGE “BREAKING NEWS”
   Fills #breakingNews from /data/news-uk.json or /data/news-us.json and types
   the headlines out one character at a time, in the site's chalk font.

   - The section is already in the page as plain HTML (the last stories baked
     in), so with no JavaScript, or if the fetch fails, visitors still see it.
   - Screen readers get each headline from the link's aria-label; the typed
     letters are aria-hidden, so nothing is read out letter by letter.
   - prefers-reduced-motion: the text appears at once, with no cursor.
   - If the data is more than MAX_AGE_DAYS old the section hides itself rather
     than call old stories “breaking”.
   Daily refresh instructions: news/README.md
   ========================================================================== */
(function () {
  "use strict";

  var MAX_AGE_DAYS = 7;
  var CHAR_MS = 30;

  var root = document.getElementById("breakingNews");
  if (!root) return;

  var edition = root.getAttribute("data-edition") === "us" ? "us" : "uk";
  var src = root.getAttribute("data-src");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
    "September", "October", "November", "December"];

  function fmt(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!m) return "";
    var d = +m[3], mo = MONTHS[+m[2] - 1], y = m[1];
    return edition === "uk" ? d + " " + mo + " " + y : mo + " " + d + ", " + y;
  }

  function isStale(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
    if (!m) return false;
    var age = (Date.now() - Date.UTC(+m[1], +m[2] - 1, +m[3])) / 86400000;
    return age > MAX_AGE_DAYS;
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(u || "") ? u : null;
  }

  function validate(data) {
    if (!data || !Array.isArray(data.stories)) return null;
    var out = [];
    for (var i = 0; i < data.stories.length && out.length < 2; i++) {
      var s = data.stories[i];
      if (s && s.headline && s.summary && s.source && safeUrl(s.url) && s.published) out.push(s);
    }
    return out.length ? { updated: data.updated, stories: out } : null;
  }

  function buildStory(s) {
    var art = el("article", "bn-story");
    var h3 = el("h3", "bn-story__title");
    var a = el("a");
    a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    h3.appendChild(a);
    art.appendChild(h3);
    art.appendChild(el("p", "bn-story__summary", s.summary));
    var meta = el("p", "bn-story__meta");
    meta.appendChild(el("span", "bn-story__source", s.source));
    meta.appendChild(document.createTextNode(" \u00b7 "));
    var t = el("time", null, fmt(s.published));
    t.setAttribute("dateTime", s.published);
    meta.appendChild(t);
    art.appendChild(meta);
    var go = el("a", "bn-story__go", "Read the story \u2192");
    go.href = s.url; go.target = "_blank"; go.rel = "noopener noreferrer";
    go.setAttribute("aria-label", "Read the story: " + s.headline + " (opens in a new tab)");
    art.appendChild(go);
    a.textContent = s.headline;
    return art;
  }

  function render(data) {
    var list = root.querySelector(".bn__list");
    list.textContent = "";
    data.stories.forEach(function (s) { list.appendChild(buildStory(s)); });
    var up = root.querySelector(".bn__updated");
    if (up && data.updated) {
      up.textContent = "Updated ";
      var t = el("time", null, fmt(data.updated));
      t.setAttribute("dateTime", data.updated);
      up.appendChild(t);
    }
  }

  /* Turn each headline link into: invisible full text (reserves the space, so
     nothing jumps) + typed text + cursor, all hidden from screen readers. */
  function prepareTyping() {
    var items = [];
    root.querySelectorAll(".bn-story").forEach(function (story) {
      var a = story.querySelector(".bn-story__title a");
      var text = a.textContent;
      a.setAttribute("aria-label", text);
      a.textContent = "";
      var sizer = el("span", "bn-type__sizer", text);
      var live = el("span", "bn-type__live");
      var typed = el("span", "bn-type__typed");
      var cursor = el("span", "bn-type__cursor", "|");
      live.appendChild(typed);
      live.appendChild(cursor);
      [sizer, live].forEach(function (n) { n.setAttribute("aria-hidden", "true"); a.appendChild(n); });
      story.classList.add("bn-story--pending");
      items.push({ story: story, text: text, typed: typed, cursor: cursor });
    });
    return items;
  }

  function reveal(item) {
    item.story.classList.remove("bn-story--pending");
    item.story.classList.add("bn-story--done");
  }

  function run(items) {
    var i = 0;
    function next() {
      if (i >= items.length) return;
      var item = items[i++], n = 0;
      item.story.classList.remove("bn-story--pending");
      item.story.classList.add("bn-story--typing");
      item.cursor.classList.add("is-active");
      (function tick() {
        n++;
        item.typed.textContent = item.text.slice(0, n);
        if (n < item.text.length) {
          var ch = item.text.charAt(n - 1);
          setTimeout(tick, /[,.:;]/.test(ch) ? CHAR_MS * 6 : CHAR_MS);
        } else {
          item.story.classList.remove("bn-story--typing");
          item.story.classList.add("bn-story--done");
          if (i < items.length) item.cursor.classList.remove("is-active");
          setTimeout(next, 350);
        }
      })();
    }
    next();
  }

  function start() {
    var items = prepareTyping();
    if (reduce) {
      items.forEach(function (it) { it.typed.textContent = it.text; reveal(it); });
      return;
    }
    root.classList.add("bn--typing");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) { io.disconnect(); run(items); }
      }, { threshold: 0.6 });
      io.observe(items[0].story);
    } else {
      run(items);
    }
  }

  function finish(data) {
    if (isStale(data.updated)) { root.hidden = true; return; }
    start();
  }

  var baked = {
    updated: (root.querySelector(".bn__updated time") || {}).getAttribute
      ? root.querySelector(".bn__updated time").getAttribute("datetime") : null
  };

  if (!src || !window.fetch) { finish(baked); return; }

  fetch(src, { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) {
      var data = validate(json);
      if (!data) throw new Error("bad data");
      render(data);
      finish(data);
    })
    .catch(function () { finish(baked); });
})();
