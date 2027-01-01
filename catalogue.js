/* The Teacher Vault — shop search/filters and product preview lightbox.
   Shop data comes from /data/shop-uk.json or /data/shop-us.json, which
   tools/build_catalogue.py builds from data/products-*.json. Do not edit by hand. */
(function () {
  "use strict";

  /* ---------------- lightbox (product pages) ----------------
     The viewer is moved to <body> so no stacking context (e.g. <main>) can put it under the sticky header. */
  var lb = document.getElementById("lightbox");
  if (lb) {
    if (lb.parentNode !== document.body) document.body.appendChild(lb);
    var img = lb.querySelector("img"), cap = lb.querySelector(".lightbox__cap"), closeBtn = lb.querySelector(".lightbox__close"),
        prevBtn = lb.querySelector(".lightbox__prev"), nextBtn = lb.querySelector(".lightbox__next"), count = lb.querySelector(".lightbox__count"), last = null;
    var items = function () { return Array.prototype.slice.call(document.querySelectorAll("[data-full]")).filter(function (b) { return !lb.contains(b); }); };
    var open = function (btn) {
      last = btn;
      img.src = btn.getAttribute("data-full");
      img.alt = btn.getAttribute("data-alt") || "";
      cap.textContent = btn.getAttribute("data-alt") || "";
      var all = items(), i = all.indexOf(btn);
      if (count) count.textContent = all.length > 1 ? (i + 1) + " of " + all.length : "";
      if (prevBtn) prevBtn.hidden = all.length < 2;
      if (nextBtn) nextBtn.hidden = all.length < 2;
      if (lb.hidden) { lb.hidden = false; document.documentElement.classList.add("lightbox-open"); closeBtn.focus(); }
    };
    var close = function () {
      lb.hidden = true;
      document.documentElement.classList.remove("lightbox-open");
      if (last) last.focus();
    };
    var step = function (dir) {
      var all = items(), i = all.indexOf(last);
      if (i < 0 || all.length < 2) return;
      open(all[(i + dir + all.length) % all.length]);
    };
    document.addEventListener("click", function (e) {
      if (!lb.hidden) {
        if (e.target.closest(".lightbox__prev")) { step(-1); return; }
        if (e.target.closest(".lightbox__next")) { step(1); return; }
        if (e.target === lb || e.target.closest(".lightbox__close") || e.target.classList.contains("lightbox__stage")) { close(); return; }
        return;
      }
      var b = e.target.closest("[data-full]");
      if (b) { e.preventDefault(); open(b); }
    });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        var f = Array.prototype.slice.call(lb.querySelectorAll("button:not([hidden])"));
        if (!f.length) return;
        var first = f[0], lastF = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastF.focus(); }
        else if (!e.shiftKey && document.activeElement === lastF) { e.preventDefault(); first.focus(); }
      }
    });
    var sx = null;
    lb.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    });
  }

  /* ---------------- shop ---------------- */
  var shop = document.getElementById("shop");
  if (!shop) return;
  var $ = function (id) { return document.getElementById(id); };
  var grid = $("shopGrid"), count = $("shopCount"), more = $("shopMore"), empty = $("shopEmpty");
  var form = shop.querySelector(".shop-filters");
  var sym = shop.getAttribute("data-sym") || "";
  var pageSize = parseInt(shop.getAttribute("data-page-size"), 10) || 24;
  var fields = { q: $("shopQ"), subject: $("shopSubject"), level: $("shopLevel"), year: $("shopYear"), price: $("shopPrice"), type: $("shopType"), sort: $("shopSort") };
  var state = { cat: "", shown: pageSize };
  var data = null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function card(p) {
    var meta = [p.lt];
    if (p.pg) meta.push(p.pg + " pages");
    meta.push(p.f);
    var badge = p.c.indexOf("illustrated") > -1 ? '<span class="shop-card__badge">Illustrated set</span>' : (p.c.indexOf("bundles") > -1 ? '<span class="shop-card__badge">Bundle</span>' : "");
    var price = p.st === "coming-soon" ? "Coming soon" : sym + p.p.toFixed(2);
    return '<article class="shop-card" data-id="' + esc(p.id) + '"><a class="shop-card__media" href="' + esc(p.u) + '" tabindex="-1" aria-hidden="true"><img src="' + esc(p.i) + '" alt="" width="400" height="400" loading="lazy" decoding="async"></a>' +
      '<div class="shop-card__body">' + badge + '<h3 class="shop-card__title"><a href="' + esc(p.u) + '">' + esc(p.t) + '</a></h3>' +
      '<p class="shop-card__meta">' + meta.map(esc).join(" · ") + '</p>' +
      '<div class="shop-card__foot"><span class="shop-card__price">' + esc(price) + '</span><a class="btn btn--primary btn--sm shop-card__cta" href="' + esc(p.u) + '" aria-label="View ' + esc(p.t) + '">View product</a></div></div></article>';
  }

  function matches(p) {
    var v = function (k) { return fields[k] ? fields[k].value : ""; };
    if (state.cat && p.c.indexOf(state.cat) < 0) return false;
    if (v("subject") && p.s !== v("subject")) return false;
    if (v("level") && p.l.indexOf(v("level")) < 0) return false;
    if (v("year") && p.y.indexOf(v("year")) < 0) return false;
    if (v("type") && p.rt !== v("type")) return false;
    if (v("price")) {
      var r = v("price").split("-"); if (p.p < +r[0] || p.p >= +r[1]) return false;
    }
    var q = v("q").trim().toLowerCase();
    if (q) {
      var hay = (p.t + " " + p.s + " " + p.rt + " " + p.lt + " " + p.q).toLowerCase();
      var words = q.split(/\s+/);
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }

  function sorted(list) {
    var s = fields.sort.value;
    return list.slice().sort(function (a, b) {
      if (s === "price-asc") return a.p - b.p || (a.d < b.d ? 1 : -1);
      if (s === "price-desc") return b.p - a.p || (a.d < b.d ? 1 : -1);
      return a.d < b.d ? 1 : a.d > b.d ? -1 : (a.id < b.id ? -1 : 1);
    });
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (state.cat) params.set("cat", state.cat);
    Object.keys(fields).forEach(function (k) { var val = fields[k].value; if (val && !(k === "sort" && val === "new")) params.set(k, val); });
    var qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
  }

  function render() {
    if (!data) return;
    var list = sorted(data.filter(matches));
    var page = list.slice(0, state.shown);
    grid.innerHTML = page.map(card).join("");
    count.textContent = list.length ? "Showing " + page.length + " of " + list.length + " resource" + (list.length === 1 ? "" : "s") : "";
    empty.hidden = list.length > 0;
    more.hidden = list.length <= state.shown;
    shop.querySelectorAll(".shop-chip").forEach(function (c) {
      var on = c.getAttribute("data-cat") === state.cat;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    syncUrl();
  }

  function reset() {
    state.cat = ""; state.shown = pageSize;
    Object.keys(fields).forEach(function (k) { fields[k].value = k === "sort" ? "new" : ""; });
    render();
  }

  // read filters from the URL (e.g. /shop?cat=illustrated from the homepage)
  var params = new URLSearchParams(location.search);
  state.cat = params.get("cat") || "";
  Object.keys(fields).forEach(function (k) {
    var val = params.get(k);
    if (val && fields[k]) fields[k].value = val;
  });

  form.addEventListener("input", function () { state.shown = pageSize; render(); });
  form.addEventListener("change", function () { state.shown = pageSize; render(); });
  form.addEventListener("reset", function (e) { e.preventDefault(); reset(); });
  shop.addEventListener("click", function (e) {
    var chip = e.target.closest(".shop-chip");
    if (chip) { state.cat = chip.getAttribute("data-cat"); state.shown = pageSize; render(); }
    if (e.target.closest("[data-shop-clear]")) reset();
  });
  more.addEventListener("click", function () { state.shown += pageSize; render(); });

  fetch(shop.getAttribute("data-index"), { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (rows) { data = rows; render(); })
    .catch(function () { /* keep the server-rendered first page */ });
})();
