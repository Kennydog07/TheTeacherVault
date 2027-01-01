#!/usr/bin/env python3
"""
The Teacher Vault catalogue builder.

ONE source of truth for every paid product:
    data/products-uk.json   (UK shop, GBP)
    data/products-us.json   (USA shop, USD)
    data/categories.json    (shop categories, with UK and US labels)

Run from the repo root (Python 3.8+, no extra packages, no network):
    python3 tools/build_catalogue.py

It (re)generates:
    shop.html, us/shop.html                 the shop pages (first page of cards baked in for SEO)
    data/shop-uk.json, data/shop-us.json    compact index the shop search/filters load
    <product>.html for entries with "page": "template"   (full product page from one template)
    a marked "catalogue:extras" block (buying info, FAQ, related products) and, if the page has
        none, Product JSON-LD on entries with "page": "existing" (hand-built pages are adopted as-is)
    the marked homepage sections in index.html and us/index.html (new releases, illustrated sets,
        best value, school plays, hero artwork)
    the window.TV_US_STORE object in us/store.js (US Buy buttons)
    missing <url> entries in sitemap.xml

Everything it writes sits between <!--catalogue:NAME:start--> / <!--catalogue:NAME:end--> markers
or in files it owns, so running it twice changes nothing. See PUBLISHING.md.
"""
import html, json, re, sys, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://theteachervault.com"
TODAY = datetime.date.today().isoformat()
PAGE_SIZE = 24

REG = {
    "uk": dict(data="data/products-uk.json", index="data/shop-uk.json", cur="GBP", sym="£", lang="en-GB",
               shop="/shop", shopfile="shop.html", home="index.html", free="/free-resources", news="/news",
               levelKey="keyStages", yearKey="years", levelLabel="Key stage", yearLabel="Year group",
               brand="The Teacher Vault", colour="colour", licence="licence", edition="UK"),
    "us": dict(data="data/products-us.json", index="data/shop-us.json", cur="USD", sym="$", lang="en-US",
               shop="/us/shop", shopfile="us/shop.html", home="us/index.html", free="/us/free-resources", news="/us/news",
               levelKey="gradeBands", yearKey="grades", levelLabel="Grade level", yearLabel="Grade",
               brand="The Teacher Vault USA", colour="color", licence="license", edition="USA"),
}
UK_LEVELS = ["EYFS", "KS1", "KS2", "KS3", "KS4", "Teachers"]
UK_YEARS = ["Reception"] + ["Year %d" % i for i in range(1, 12)]
US_BANDS = ["K", "1-2", "3-5", "6-8", "9-12", "Teachers"]
US_BAND_LABEL = {"K": "Kindergarten", "1-2": "Grades 1–2", "3-5": "Grades 3–5", "6-8": "Grades 6–8", "9-12": "Grades 9–12", "Teachers": "For teachers"}
US_GRADES = ["K"] + [str(i) for i in range(1, 13)]
REQUIRED = ["id", "title", "summary", "url", "page", "price", "currency", "categories", "subject",
            "resourceType", "format", "image", "added", "status"]

E = lambda s: html.escape(str(s if s is not None else ""), quote=True)


def load(region):
    r = REG[region]
    items = json.loads((ROOT / r["data"]).read_text(encoding="utf-8"))
    ids = set()
    for p in items:
        miss = [k for k in REQUIRED if p.get(k) in (None, "", [])]
        if miss:
            sys.exit("%s: product %r is missing %s" % (r["data"], p.get("id"), ", ".join(miss)))
        if p["id"] in ids:
            sys.exit("%s: duplicate id %r" % (r["data"], p["id"]))
        ids.add(p["id"])
        p["_region"] = region
    return items


def cats():
    return json.loads((ROOT / "data/categories.json").read_text(encoding="utf-8"))


def visible(items):
    return [p for p in items if p.get("status") in ("live", "coming-soon")]


def in_season(p):
    """False for expired seasonal products: "seasonalEnd" (YYYY-MM-DD) in the past, or today outside a
    yearly "seasonWindow" ["MM-DD", "MM-DD"]. They stay in the shop; only the homepage sections skip them."""
    if p.get("seasonalEnd") and p["seasonalEnd"] < TODAY:
        return False
    w = p.get("seasonWindow")
    if w:
        md = TODAY[5:]
        return (w[0] <= md <= w[1]) if w[0] <= w[1] else (md >= w[0] or md <= w[1])
    return True


def money(p):
    return REG[p["_region"]]["sym"] + ("%.2f" % float(p["price"]))


def page_file(url):
    u = url.split("#")[0].strip("/")
    return ROOT / (u + ".html")


def level_text(p):
    if p["_region"] == "uk":
        ys, ks = p.get("years") or [], p.get("keyStages") or []
        if not ys:
            return "For teachers"
        def short(y):
            return y.replace("Year ", "")
        if len(ys) == 1:
            t = ys[0]
        elif ys[0] == "Reception":
            t = "Reception–Year " + short(ys[-1])
        else:
            t = "Years %s–%s" % (short(ys[0]), short(ys[-1]))
        return "%s (%s)" % (t, "/".join(ks))
    gs = p.get("grades") or []
    if not gs:
        return "For teachers"
    name = lambda g: "Kindergarten" if g == "K" else "Grade " + g
    if len(gs) == 1:
        return name(gs[0])
    if gs[0] == "K":
        return "Kindergarten–Grade " + gs[-1]
    return "Grades %s–%s" % (gs[0], gs[-1])


def age_text(p):
    if p.get("ageMin"):
        return "Ages %d–%d" % (p["ageMin"], p["ageMax"])
    return "Teachers"


def tax_note(p):
    if p["_region"] == "uk":
        inc = float(p["price"]) * 1.2
        return ("Price in pounds sterling. Gumroad adds VAT at checkout where it applies, so UK buyers pay about "
                "£%.2f including VAT. Buyers outside the UK may see the price converted to their own currency." % inc)
    return ("Price in US dollars. Gumroad may add sales tax at checkout, depending on where you live. "
            "Buyers outside the US may see the price converted to their own currency.")


def cat_label(cid, region, catlist):
    for c in catlist:
        if c["id"] == cid:
            return c[region]
    return cid


# ---------------------------------------------------------------- cards
def card(p, lazy=True, catlist=None, heading="h3"):
    r = REG[p["_region"]]
    soon = p.get("status") == "coming-soon"
    meta = [level_text(p)]
    if p.get("pages"):
        meta.append("%d pages" % p["pages"])
    if p.get("bundle"):
        meta.append("%d resources" % len(p["bundle"]))
    meta.append(p["format"])
    badge = ""
    if "illustrated" in p["categories"]:
        badge = '<span class="shop-card__badge">Illustrated set</span>'
    elif "bundles" in p["categories"]:
        badge = '<span class="shop-card__badge">Bundle</span>'
    price = '<span class="shop-card__price">%s</span>' % (E(money(p)) if not soon else "Coming soon")
    return ('<article class="shop-card" data-id="%s">'
            '<a class="shop-card__media" href="%s" tabindex="-1" aria-hidden="true">'
            '<img src="%s" alt="" width="400" height="400" %sdecoding="async"></a>'
            '<div class="shop-card__body">%s<%s class="shop-card__title"><a href="%s">%s</a></%s>'
            '<p class="shop-card__meta">%s</p>'
            '<div class="shop-card__foot">%s<a class="btn btn--primary btn--sm shop-card__cta" href="%s" aria-label="View %s">View product</a></div>'
            '</div></article>') % (
        E(p["id"]), E(p["url"]), E(p["image"]), 'loading="lazy" ' if lazy else "", badge, heading, E(p["url"]), E(p["title"]), heading,
        " · ".join(E(m) for m in meta), price, E(p["url"]), E(p["title"]))


def grid(items, cls="shop-grid"):
    return '<div class="%s">%s</div>' % (cls, "".join(card(p) for p in items))


def newest(items):
    return sorted(items, key=lambda p: (p["added"], p["id"]), reverse=True)


# ---------------------------------------------------------------- related
def related(p, items, n=4):
    def score(q):
        s = 2 * len(set(p["categories"]) & set(q["categories"]))
        s += 2 if p["subject"] == q["subject"] else 0
        yk = REG[p["_region"]]["yearKey"]
        s += min(3, len(set(p.get(yk) or []) & set(q.get(yk) or [])))
        return s
    pool = [q for q in items if q["id"] != p["id"] and q.get("status") == "live"]
    bundles = [q for q in pool if p["id"] in (q.get("bundle") or [])]
    rest = sorted((q for q in pool if q not in bundles), key=lambda q: (-score(q), q["added"]), reverse=False)
    rest = [q for q in rest if score(q) > 0]
    return (bundles + rest)[:n]


# ---------------------------------------------------------------- bundles
def fmt_money(region, v):
    return REG[region]["sym"] + ("%.2f" % v)


def bundle_maths(p, items):
    """Members, total bought separately, saving and percentage, all worked out from the
    current catalogue prices so the numbers can never drift from the individual product pages."""
    byid = {q["id"]: q for q in items}
    missing = [i for i in p["bundle"] if i not in byid]
    if missing:
        sys.exit("bundle %r lists unknown products: %s" % (p["id"], ", ".join(missing)))
    members = [byid[i] for i in p["bundle"]]
    total = round(sum(float(m["price"]) for m in members), 2)
    saving = round(total - float(p["price"]), 2)
    if saving <= 0:
        sys.exit("bundle %r costs more than its products bought separately" % p["id"])
    return members, total, saving, int(round(100 * saving / total))


def bundles_for(p, items):
    return [q for q in items if q.get("status") == "live" and q.get("buyUrl") and p["id"] in (q.get("bundle") or [])]


def bundle_callout(p, items):
    bs = bundles_for(p, items)
    if not bs:
        return ""
    region = p["_region"]
    vat = " (prices before VAT)" if region == "uk" else ""
    rows = []
    for b in bs:
        members, total, saving, pct = bundle_maths(b, items)
        rows.append('<li><a href="%s">%s</a>: %d resources for %s instead of %s bought separately%s. You save %s (%d%%).</li>'
                    % (E(b["url"]), E(b["title"].split(":")[0]), len(members), E(money(b)), E(fmt_money(region, total)), vat, E(fmt_money(region, saving)), pct))
    return ('<div class="pp-bundle-save"><h2>Save with the bundle</h2><p>This resource is also part of %s:</p><ul>%s</ul></div>'
            % ("a bundle" if len(bs) == 1 else "these bundles", "".join(rows)))


def bundle_table(p, items):
    region = p["_region"]
    members, total, saving, pct = bundle_maths(p, items)
    d = p.get("details") or {}
    inc = d.get("includes") or []
    rows = "".join('<tr><th scope="row"><a href="%s">%s</a>%s</th><td>%s</td></tr>'
                   % (E(m["url"]), E(m["title"]), ('<span class="pp-bundle-note">%s</span>' % E(inc[i].split(": ", 1)[-1]) if i < len(inc) else ""),
                      E(money(m))) for i, m in enumerate(members))
    vat = " (before VAT)" if region == "uk" else ""
    return ('<h2>What you get</h2><p>%d resources in one download. Each one is also sold on its own; the prices below are the current individual prices%s.</p>'
            '<div class="pp-table-wrap"><table class="pp-bundle-table"><caption class="sr-only">Products in %s and their individual prices</caption>'
            '<thead><tr><th scope="col">Resource</th><th scope="col">Bought separately</th></tr></thead><tbody>%s</tbody>'
            '<tfoot><tr><th scope="row">Total bought separately</th><td>%s</td></tr>'
            '<tr><th scope="row">Bundle price</th><td>%s</td></tr>'
            '<tr class="pp-bundle-saving"><th scope="row">You save</th><td>%s (%d%%)</td></tr></tfoot></table></div>') % (
        len(members), vat, E(p["title"]), rows, E(fmt_money(region, total)), E(money(p)), E(fmt_money(region, saving)), pct)


def bundle_buyline(p, items):
    region = p["_region"]
    members, total, saving, pct = bundle_maths(p, items)
    return '<p class="pp-bundle-line">%d resources. Bought separately: %s. You save %s (%d%%).</p>' % (
        len(members), E(fmt_money(region, total)), E(fmt_money(region, saving)), pct)


LANDING = {"uk": [], "us": []}

# ---------------------------------------------------------------- topic / curriculum landing pages
def load_landing():
    f = ROOT / "data/landing-pages.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {"uk": [], "us": []}


def topic_links(p, landing):
    return [(pg["url"], pg["label"]) for pg in landing.get(p["_region"], [])
            if any(p["id"] in g["ids"] for g in pg["productGroups"])]


def paid_card(p):
    c = card(p)
    return c.replace('<div class="shop-card__body">', '<div class="shop-card__body"><span class="fp-label fp-label--paid">Paid</span>', 1)


def landing_page(region, pg, items, landing):
    r = REG[region]
    byid = {q["id"]: q for q in items}
    home = "/" if region == "uk" else "/us/"
    hub = "/resources" if region == "uk" else "/us/resources"
    groups_html, listed = "", []
    for g in pg["productGroups"]:
        ps = [byid[i] for i in g["ids"] if i in byid and byid[i].get("status") == "live"]
        if pg.get("seasonal"):
            ps = sorted(ps, key=lambda q: not in_season(q))
        if not ps:
            continue
        listed += ps
        note = ('<p class="lp-note">%s</p>' % E(g["note"])) if g.get("note") else ""
        gid = re.sub(r"[^a-z0-9]+", "-", g["title"].lower()).strip("-")
        groups_html += ('<section class="lp-group" aria-labelledby="g-%s"><h2 id="g-%s">%s</h2>%s<div class="shop-grid">%s</div></section>'
                        % (gid, gid, E(g["title"]), note, "".join(paid_card(p) for p in ps)))
    if pg.get("seasonal"):
        now = [p for p in listed if in_season(p)]
    free_items = [('<li><span class="fp-label fp-label--free">Free</span> <a href="%s"%s>%s</a>%s</li>'
                   % (E(u), "" if pg.get("freeType") == "app" else " download", E(t), "" if pg.get("freeType") == "app" else " <span class=\"lp-fmt\">(PDF)</span>")) for t, u in pg.get("free") or []]
    samples = [p for p in listed if p.get("sample")]
    seen = set()
    for p in samples:
        if p["id"] in seen:
            continue
        seen.add(p["id"])
        free_items.append('<li><span class="fp-label fp-label--free">Free sample</span> <a href="%s" download>%s</a> <span class="lp-fmt">(PDF)</span></li>' % (E(p["sample"]), E(p["title"])))
    free_html = ""
    if free_items:
        more = pg.get("freeMore")
        free_html = ('<section class="lp-free" aria-labelledby="lp-free-h"><h2 id="lp-free-h">Free to download</h2>'
                     '<p>%s</p><ul class="lp-free-list">%s</ul>%s</section>') % (
            "No sign-up needed. Free samples are real pages from the paid resources." if region == "uk" else "No sign-up needed. Free samples are real pages from the paid resources.",
            "".join(free_items), ('<p><a class="btn btn--ghost btn--sm" href="%s">%s</a></p>' % (E(more[1]), E(more[0]))) if more else "")
    others = [x for x in landing[region] if x["id"] != pg["id"]]
    other_html = '<nav class="lp-more" aria-label="More collections"><h2>More collections</h2><ul>%s</ul></nav>' % "".join(
        '<li><a href="%s">%s</a></li>' % (E(x["url"]), E(x["h1"])) for x in others)
    intro = "".join('<p class="lede">%s</p>' % E(t) for t in pg["intro"])
    ld_list = {"@context": "https://schema.org", "@type": "CollectionPage", "name": pg["h1"], "description": pg["desc"],
               "url": SITE + pg["url"], "inLanguage": r["lang"], "isPartOf": {"@type": "WebSite", "name": r["brand"], "url": SITE + home},
               "mainEntity": {"@type": "ItemList", "numberOfItems": len(listed), "itemListElement": [
                   {"@type": "ListItem", "position": i + 1, "url": SITE + p["url"].split("#")[0] + ("#bundle" if "#bundle" in p["url"] else ""), "name": p["title"]}
                   for i, p in enumerate(listed)]}}
    ld_bc = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + home},
        {"@type": "ListItem", "position": 2, "name": "Resources by topic", "item": SITE + hub},
        {"@type": "ListItem", "position": 3, "name": pg["h1"], "item": SITE + pg["url"]}]}
    extra = "".join('<script type="application/ld+json">%s</script>\n' % json.dumps(x, ensure_ascii=False).replace("</", "<\\/") for x in (ld_list, ld_bc))
    out = head(pg["title"], pg["desc"], pg["url"], pg["image"], region, extra=extra, alt_url=pg.get("altUrl"))
    out += shell_open("landing-" + pg["id"])
    out += """  <section class="section lp-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="%(home)s">Home</a> / <a href="%(hub)s">Resources by topic</a> / <span aria-current="page">%(h1)s</span></nav>
      <h1>%(h1)s</h1>
      %(intro)s
      <p class="lp-key"><span class="fp-label fp-label--free">Free</span> free to download &nbsp; <span class="fp-label fp-label--paid">Paid</span> one-off payment on Gumroad, no subscription</p>
    </div>
  </section>
  <section class="section paper-section">
    <div class="container">
      %(free)s
      %(groups)s
      %(other)s
    </div>
  </section>
""" % dict(home=home, hub=hub, h1=E(pg["h1"]), intro=intro, free=free_html, groups=groups_html, other=other_html)
    out += shell_close(region, "landing_" + pg["id"].replace("-", "_"))
    return out, listed


def landing_hub(region, landing):
    r = REG[region]
    url = "/resources" if region == "uk" else "/us/resources"
    home = "/" if region == "uk" else "/us/"
    title = "Resources by Topic | %s" % r["brand"]
    if region == "uk":
        desc = "Browse The Teacher Vault by topic: KS1 phonics, KS2 science, KS2 grammar and punctuation, primary school plays, teacher productivity tools and seasonal collections."
        lede = "Find resources by topic. Each collection lists the free downloads first, then the paid resources and any bundles."
    else:
        desc = "Browse The Teacher Vault USA by topic: grade 3–5 science, elementary math, school plays and seasonal collections."
        lede = "Find resources by topic. Each collection lists the free downloads first, then the paid resources and any bundles."
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Resources by topic", "url": SITE + url, "inLanguage": r["lang"],
          "mainEntity": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": SITE + pg["url"], "name": pg["h1"]} for i, pg in enumerate(landing[region])]}}
    out = head(title, desc, url, landing[region][0]["image"], region, extra='<script type="application/ld+json">%s</script>\n' % json.dumps(ld, ensure_ascii=False),
               alt_url="/us/resources" if region == "uk" else "/resources")
    out += shell_open("landing-hub")
    cards = "".join('<li class="lp-hub-card"><a href="%s"><img src="%s" alt="" width="120" height="120" loading="lazy" decoding="async"><span><strong>%s</strong><span>%s</span></span></a></li>'
                    % (E(pg["url"]), E(pg["image"]), E(pg["h1"]), E(pg["desc"].split(". ")[0] + ".")) for pg in landing[region])
    out += """  <section class="section lp-hero"><div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="%s">Home</a> / <span aria-current="page">Resources by topic</span></nav>
      <h1>Resources by topic</h1><p class="lede">%s</p></div></section>
  <section class="section paper-section"><div class="container"><ul class="lp-hub">%s</ul>
  <p class="pp-shoplink"><a class="btn btn--ghost" href="%s">Browse the full shop</a></p></div></section>
""" % (home, E(lede), cards, r["shop"])
    out += shell_close(region, "landing_hub")
    return out


# ---------------------------------------------------------------- JSON-LD
def product_ld(p):
    r = REG[p["_region"]]
    url = SITE + p["url"].split("#")[0]
    d = {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": url + "#product",
        "name": p["title"],
        "description": p["summary"],
        "image": [SITE + p["image"]] + [SITE + x["src"] for x in (p.get("previews") or [])[:3]],
        "sku": p["id"] + ("-us" if p["_region"] == "us" and not p["id"].endswith("-us") else ""),
        "brand": {"@type": "Brand", "name": "The Teacher Vault"},
        "category": cat_label(p["categories"][0], p["_region"], cats()),
        "audience": {"@type": "EducationalAudience", "educationalRole": "teacher"},
        "offers": {
            "@type": "Offer",
            "url": url,
            "price": "%.2f" % float(p["price"]),
            "priceCurrency": r["cur"],
            "availability": "https://schema.org/InStock" if p.get("status") == "live" else "https://schema.org/PreOrder",
            "seller": {"@type": "Organization", "name": "The Teacher Vault"},
        },
    }
    return '<script type="application/ld+json">%s</script>' % json.dumps(d, ensure_ascii=False).replace("</", "<\\/")


def breadcrumb_ld(p):
    r = REG[p["_region"]]
    home = SITE + ("/" if p["_region"] == "uk" else "/us/")
    d = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": home},
        {"@type": "ListItem", "position": 2, "name": "Shop", "item": SITE + r["shop"]},
        {"@type": "ListItem", "position": 3, "name": p["title"], "item": SITE + p["url"]}]}
    return '<script type="application/ld+json">%s</script>' % json.dumps(d, ensure_ascii=False)


# ---------------------------------------------------------------- shared page shell
def head(title, desc, url, image, region, extra="", og_type="website", alt_url=None):
    r = REG[region]
    alts = '<link rel="alternate" hreflang="%s" href="%s">' % (r["lang"], SITE + url)
    if alt_url:
        other = "us" if region == "uk" else "uk"
        alts += '<link rel="alternate" hreflang="%s" href="%s">' % (REG[other]["lang"], SITE + alt_url)
        alts += '<link rel="alternate" hreflang="x-default" href="%s">' % (SITE + (url if region == "uk" else alt_url))
    return ("""<!DOCTYPE html>
<html lang="%(lang)s">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>%(title)s</title>
<meta name="description" content="%(desc)s">
<link rel="canonical" href="%(canon)s">
%(alts)s
<meta property="og:type" content="%(og_type)s">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:url" content="%(canon)s">
<meta property="og:image" content="%(image)s">
<meta property="og:locale" content="%(locale)s">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="%(title)s">
<meta name="twitter:description" content="%(desc)s">
<meta name="twitter:image" content="%(image)s">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/images/logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Permanent+Marker&display=swap">
<link rel="stylesheet" href="/styles.css">
<link rel="alternate" type="application/rss+xml" title="%(brand)s: new resources" href="%(feed)s">
%(extra)s
<script src="/region.js"></script>
<script defer src="/analytics.js"></script>
</head>
""") % dict(lang=r["lang"], title=E(title), desc=E(desc), canon=E(SITE + url), alts=alts, og_type=og_type,
             image=E(SITE + image), locale=r["lang"].replace("-", "_"), extra=extra, brand=E(r["brand"]), feed="/feed.xml" if region == "uk" else "/us/feed.xml")


def shell_open(page_id):
    return ('<body data-page="%s">\n<div class="chalk-texture" aria-hidden="true"></div>\n'
            '<a class="sr-only" href="#main">Skip to main content</a>\n'
            '<header class="site-header" id="site-header"></header>\n<main id="main">\n') % E(page_id)


def shell_close(region, campaign, scripts=""):
    if region == "us":
        scripts = '<script src="/us/store.js"></script>\n' + scripts
    return ('  <section class="section" id="newsletterCta"></section>\n</main>\n'
            '<footer class="site-footer" id="site-footer"></footer>\n'
            '<script src="/apps-data.js"></script>\n<script src="/script.js"></script>\n%s'
            '<script>renderNewsletterCTA(document.getElementById("newsletterCta"), '
            '"https://theteachervault.beehiiv.com/subscribe?utm_source=theteachervault&utm_medium=website&utm_campaign=%s");</script>\n'
            '</body>\n</html>\n') % (scripts, campaign)


# ---------------------------------------------------------------- shop page
def shop_page(region, items, catlist):
    r = REG[region]
    vis = newest(visible(items))
    present = {c for p in vis for c in p["categories"]}
    catopts = [c for c in catlist if c["id"] in present]
    subjects = sorted({p["subject"] for p in vis})
    types = sorted({p["resourceType"] for p in vis})
    if region == "uk":
        levels = [l for l in UK_LEVELS if any(l in (p.get("keyStages") or []) for p in vis)]
        lev_opts = "".join('<option value="%s">%s</option>' % (E(l), "For teachers" if l == "Teachers" else E(l)) for l in levels)
        years = [y for y in UK_YEARS if any(y in (p.get("years") or []) for p in vis)]
        agemap = {"Reception": "4–5"}
        agemap.update({"Year %d" % i: "%d–%d" % (i + 4, i + 5) for i in range(1, 12)})
        year_opts = "".join('<option value="%s">%s (ages %s)</option>' % (E(y), E(y), agemap[y]) for y in years)
    else:
        levels = [l for l in US_BANDS if any(l in (p.get("gradeBands") or []) for p in vis)]
        lev_opts = "".join('<option value="%s">%s</option>' % (E(l), E(US_BAND_LABEL[l])) for l in levels)
        years = [g for g in US_GRADES if any(g in (p.get("grades") or []) for p in vis)]
        year_opts = "".join('<option value="%s">%s (ages %d–%d)</option>' % (
            E(g), "Kindergarten" if g == "K" else "Grade " + g, (0 if g == "K" else int(g)) + 5, (0 if g == "K" else int(g)) + 6) for g in years)
    sym = r["sym"]
    price_opts = ('<option value="0-3">Under %s3</option><option value="3-6">%s3 to %s6</option>'
                  '<option value="6-10">%s6 to %s10</option><option value="10-9999">%s10 and over</option>') % ((sym,) * 6)
    chips = '<button type="button" class="shop-chip is-active" data-cat="">All resources</button>' + "".join(
        '<button type="button" class="shop-chip" data-cat="%s">%s</button>' % (E(c["id"]), E(c[region])) for c in catopts)
    opt = lambda vals: "".join('<option value="%s">%s</option>' % (E(v), E(v)) for v in vals)
    title = ("Shop Teaching Resources | Printable Packs, Plays & Teacher Tools | The Teacher Vault" if region == "uk"
             else "Shop Teaching Resources | Printables, Plays & Teacher Tools | The Teacher Vault USA")
    desc = ("Browse every Teacher Vault resource for UK schools: illustrated teaching sets, KS1 and KS2 packs, school plays and teacher tools. One-off prices, no subscription, instant download."
            if region == "uk" else
            "Browse every Teacher Vault resource for US classrooms: illustrated science sets, grade-level printables, school plays and teacher tools. One-off prices, no subscription, instant download.")
    ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Shop teaching resources", "url": SITE + r["shop"],
          "mainEntity": {"@type": "ItemList", "numberOfItems": len(vis), "itemListElement": [
              {"@type": "ListItem", "position": i + 1, "url": SITE + p["url"]} for i, p in enumerate(vis[:PAGE_SIZE])]}}
    other = "/us/shop" if region == "uk" else "/shop"
    out = head(title, desc, r["shop"], vis[0]["image"] if vis else "/images/logo.png", region,
               extra='<script type="application/ld+json">%s</script>' % json.dumps(ld, ensure_ascii=False), alt_url=other)
    out += shell_open("shop")
    out += """  <section class="shop-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="%(home)s">Home</a> / <span aria-current="page">Shop</span></nav>
      <h1>Shop teaching resources</h1>
      <p class="lede">%(lede)s</p>
      <ul class="benefits benefits--inline"><li>No subscriptions</li><li>Instant downloads</li><li>Curriculum-linked resources</li></ul>
    </div>
  </section>
  <section class="section shop" id="shop" data-index="/%(index)s" data-region="%(region)s" data-sym="%(sym)s" data-page-size="%(ps)d">
    <div class="container">
      <div class="shop-chips" role="group" aria-label="Categories">%(chips)s</div>
      <form class="shop-filters" role="search" aria-label="Search and filter resources" onsubmit="return false">
        <div class="shop-filters__search"><label for="shopQ">Search</label><input id="shopQ" name="q" type="search" placeholder="Search by topic, title or skill" autocomplete="off"></div>
        <div><label for="shopSubject">Subject</label><select id="shopSubject" name="subject"><option value="">All subjects</option>%(subjects)s</select></div>
        <div><label for="shopLevel">%(levelLabel)s</label><select id="shopLevel" name="level"><option value="">All</option>%(lev)s</select></div>
        <div><label for="shopYear">%(yearLabel)s / age</label><select id="shopYear" name="year"><option value="">All</option>%(years)s</select></div>
        <div><label for="shopPrice">Price</label><select id="shopPrice" name="price"><option value="">Any price</option>%(prices)s</select></div>
        <div><label for="shopType">Resource type</label><select id="shopType" name="type"><option value="">All types</option>%(types)s</select></div>
        <div><label for="shopSort">Sort by</label><select id="shopSort" name="sort"><option value="new">Newest first</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option></select></div>
        <div class="shop-filters__clear"><button type="reset" class="btn btn--ghost btn--sm" id="shopClear">Clear all filters</button></div>
      </form>
      <p class="shop-count" id="shopCount" aria-live="polite">Showing %(shown)d of %(total)d resources</p>
      <div class="shop-grid" id="shopGrid">%(cards)s</div>
      <p class="shop-empty" id="shopEmpty" hidden>No resources match those filters. <button type="button" class="linkish" data-shop-clear>Clear all filters</button></p>
      <div class="shop-more"><button type="button" class="btn btn--ghost" id="shopMore"%(morehidden)s>Show more resources</button></div>
      <p class="shop-note">%(note)s <a href="%(free)s">Looking for free resources?</a></p>
    </div>
  </section>
""" % dict(home="/" if region == "uk" else "/us/", index=r["index"], region=region, sym=E(sym), ps=PAGE_SIZE, chips=chips,
           subjects=opt(subjects), lev=lev_opts, years=year_opts, prices=price_opts, types=opt(types),
           levelLabel=r["levelLabel"], yearLabel=r["yearLabel"], shown=min(PAGE_SIZE, len(vis)), total=len(vis),
           cards="".join(card(p, lazy=i >= 4) for i, p in enumerate(vis[:PAGE_SIZE])),
           morehidden="" if len(vis) > PAGE_SIZE else " hidden", free=r["free"],
           lede=("Printable packs, illustrated teaching sets, school plays and time-saving teacher tools for UK schools. Pay once, download straight away."
                 if region == "uk" else "Printables, illustrated science sets, school plays and time-saving teacher tools for US classrooms. Pay once, download right away."),
           note=("All prices are one-off payments through Gumroad; VAT is added at checkout where it applies." if region == "uk"
                 else "All prices are one-off payments in US dollars through Gumroad; sales tax may be added at checkout."))
    out += shell_close(region, "shop_" + region, '<script defer src="/catalogue.js"></script>\n')
    return out


def shop_index(items):
    rows = []
    for p in newest(visible(items)):
        r = REG[p["_region"]]
        rows.append({
            "id": p["id"], "t": p["title"], "u": p["url"], "p": float(p["price"]), "st": p["status"],
            "c": p["categories"], "s": p["subject"], "rt": p["resourceType"], "f": p["format"], "pg": p.get("pages"),
            "l": p.get(r["levelKey"]) or [], "y": p.get(r["yearKey"]) or [], "lt": level_text(p), "i": p["image"],
            "d": p["added"], "q": (p["summary"] + " " + " ".join(p["categories"]))[:300].lower(),
        })
    return json.dumps(rows, ensure_ascii=False, separators=(",", ":"))


# ---------------------------------------------------------------- product page (template)
def li(items):
    return "".join("<li>%s</li>" % E(x) for x in items)


def buy_button(p, label=None, cls="btn btn--primary btn--lg"):
    r = REG[p["_region"]]
    if p.get("status") != "live" or not p.get("buyUrl"):
        return '<span class="btn btn--ghost btn--lg is-coming-soon">Coming soon</span>'
    return ('<a class="%s buy-btn" href="%s" target="_blank" rel="noopener" data-product="%s">%s — %s '
            '<span class="sr-only">(opens Gumroad in a new tab)</span></a>') % (cls, E(p["buyUrl"]), E(p["id"]), E(label or "Buy now on Gumroad"), E(money(p)))


def product_page(p, items, catlist):
    r = REG[p["_region"]]
    d = p.get("details") or {}
    region = p["_region"]
    seo = p.get("seo") or {}
    title = seo.get("title") or "%s | %s | %s" % (p["title"], level_text(p).split(" (")[0], r["brand"])
    desc = (seo.get("description") or p["summary"])[:300]
    extra = ('<link rel="preload" as="image" href="%s" fetchpriority="high">\n' % E(p["image"])) + product_ld(p) + "\n" + breadcrumb_ld(p)
    out = head(title, desc, p["url"], p["image"], region, extra=extra, og_type="product", alt_url=p.get("altUrl"))
    out += shell_open(p["id"])
    previews = p.get("previews") or []
    thumbs = "".join(
        '<li><button type="button" class="pp-thumb" data-full="%s" data-alt="%s" aria-label="Enlarge: %s"><img src="%s" alt="%s" width="180" height="240" loading="lazy" decoding="async"></button></li>'
        % (E(x["src"]), E(x["alt"]), E(x["alt"]), E(x.get("thumb") or x["src"]), E(x["alt"])) for x in previews)
    facts = [("Suitable for", level_text(p) + " · " + age_text(p)), ("Subject", p["subject"]), ("Resource type", p["resourceType"])]
    if p.get("pages"):
        facts.append(("Pages", "%d pages" % p["pages"]))
    facts.append(("Format", p["format"]))
    if p.get("lowInk"):
        facts.append(("Low-ink version", "Included"))
    for a, b in d.get("facts") or []:
        facts.append((a, b))
    facts_html = "".join('<div class="pp-fact"><dt>%s</dt><dd>%s</dd></div>' % (E(a), E(b)) for a, b in facts)
    crumbs_home = "/" if region == "uk" else "/us/"
    lic_text = d.get("licence") or ("A single-teacher %s: use it with all your own classes, year after year. Please don&rsquo;t share the files or upload them to a public website. Colleagues can buy their own copy." % r["licence"])
    lic_short = d.get("licenceShort") or ("Single-teacher " + r["licence"])
    sample_top = ('<a class="pp-sample-link" href="%s" download>Free sample (PDF) — try it before you buy</a>' % E(p["sample"])) if p.get("sample") else ""
    files_html = ('<h2>What you download</h2><ul class="tick-list">%s</ul>' % li(d["files"])) if d.get("files") else ""
    sections_html = "".join('<h2>%s</h2><div class="pp-section">%s</div>' % (E(x["title"]), x["html"]) for x in (d.get("sections") or []))
    if p.get("bundle"):
        look = ('<p class="pp-look">The bundle cover and the cover of each product in it. Select an image to enlarge it.</p>') if previews else ""
    else:
        look = ('<p class="pp-look">%d real pages from the resource. Select a page to enlarge it.</p>' % len(previews)) if previews and p["resourceType"] != "Teacher app" else ""
    sample = ""
    if p.get("sample"):
        sample = ('<div class="pp-sample"><div><h2>Try a free sample</h2><p>%s Download it, print it and try it with your class before you buy.</p></div>'
                  '<a class="btn btn--ghost" href="%s" download>Download the free sample (PDF)</a></div>') % (E(p.get("sampleNote") or ""), E(p["sample"]))
    is_bundle = bool(p.get("bundle"))
    includes_html = bundle_table(p, items) if is_bundle else '<h2>What&rsquo;s included</h2><ul class="tick-list">%s</ul>' % li(d.get("includes") or [p["summary"]])
    bundle_line = bundle_buyline(p, items) if is_bundle else ""
    callout = "" if is_bundle else bundle_callout(p, items)
    rel = related(p, items)
    topics = topic_links(p, LANDING)
    topics_html = ('<p class="pp-topics">Browse more: %s</p>' % ", ".join('<a href="%s">%s resources</a>' % (E(u), E(l)) for u, l in topics)) if topics else ""
    rel_html = ('<section class="section paper-section"><div class="container"><div class="section-head"><h2>You might also like</h2></div>%s%s</div></section>'
                % (grid(rel), topics_html)) if rel else ""
    faq = d.get("faq") or generic_faq(p)
    faq_html = "".join('<details class="pp-faq"><summary>%s</summary><p>%s</p></details>' % (E(q), E(a)) for q, a in faq)
    catlinks = " ".join('<a class="pp-tag" href="%s?cat=%s">%s</a>' % (r["shop"], E(c), E(cat_label(c, region, catlist))) for c in p["categories"])
    out += """  <section class="section pp-hero">
    <div class="container">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="%(home)s">Home</a> / <a href="%(shop)s">Shop</a> / <span aria-current="page">%(title)s</span></nav>
      <div class="pp-grid">
        <div class="pp-gallery">
          <button type="button" class="pp-main" data-full="%(image)s" data-alt="%(coveralt)s" aria-label="Enlarge the cover image"><img src="%(image)s" alt="%(coveralt)s" width="%(cw)s" height="%(ch)s" fetchpriority="high" decoding="async"></button>
          <ul class="pp-thumbs%(thumbcls)s" aria-label="Preview pages (select to enlarge)">%(thumbs)s</ul>
          %(look)s
        </div>
        <div class="pp-info">
          <p class="pp-tags">%(catlinks)s</p>
          <h1>%(title)s</h1>
          <p class="lede">%(summary)s</p>
          <div class="pp-buybox">
            <p class="pp-price">%(price)s <span>one-off payment</span></p>
            %(bundle_line)s
            %(buy)s
            %(sample_top)s
            <p class="pp-tax">%(tax)s</p>
            <ul class="pp-assure"><li>Instant digital download</li><li>No subscription</li><li>%(lic_short)s</li></ul>
          </div>
          %(callout)s
          <dl class="pp-facts">%(facts)s</dl>
        </div>
      </div>
    </div>
  </section>
  <section class="section">
    <div class="container pp-body">
      <div class="pp-main-col">
        %(intro)s
        %(includes)s
        %(objectives)s
        %(curriculum)s
        %(differentiation)s
        %(uses)s
        %(sections)s
        %(files)s
        %(artwork)s
        %(sample)s
      </div>
      <aside class="pp-side">
        <div class="pp-panel"><h2>How the download works</h2><p>Select the buy button to pay securely on Gumroad, our online store. You get a download link straight away on screen and by email. Nothing is posted.</p></div>
        <div class="pp-panel"><h2>%(LicenceCap)s</h2><p>%(lic_text)s</p></div>
        <div class="pp-panel pp-panel--buy"><p class="pp-price">%(price)s</p>%(buy2)s</div>
      </aside>
    </div>
  </section>
  <section class="section paper-section"><div class="container"><div class="section-head"><h2>Frequently asked questions</h2></div><div class="pp-faqs">%(faq)s</div></div></section>
  %(related)s
  %(lightbox)s
""" % dict(home=crumbs_home, shop=r["shop"], title=E(p["title"]), image=E(p["image"]), coveralt=E("Cover of " + p["title"]),
           thumbs=thumbs, catlinks=catlinks, summary=E(p["summary"]), price=E(money(p)), buy=buy_button(p),
           buy2=buy_button(p, "Buy now", "btn btn--primary"), tax=E(tax_note(p)), licence=r["licence"], LicenceCap=r["licence"].capitalize(),
           facts=facts_html, intro=('<p class="pp-intro">%s</p>' % E(d["intro"])) if d.get("intro") else "",
           includes=includes_html, bundle_line=bundle_line, callout=callout, thumbcls=" pp-thumbs--bundle" if is_bundle else "",
           objectives=('<h2>Learning objectives</h2><ul class="tick-list">%s</ul>' % li(d["objectives"])) if d.get("objectives") else "",
           curriculum=('<h2>Curriculum links</h2><ul class="tick-list">%s</ul>' % li(d["curriculum"])) if d.get("curriculum") else "",
           differentiation=('<h2>Differentiation</h2><ul class="tick-list">%s</ul>' % li(d["differentiation"])) if d.get("differentiation") else "",
           uses=('<h2>Ways to use it in class</h2><ul class="tick-list">%s</ul>' % li(d["uses"])) if d.get("uses") else "",
           artwork=('<h2>About the illustrations</h2><p>%s</p>' % E(d["artwork"])) if d.get("artwork") else "",
           sample=sample, faq=faq_html, related=rel_html, look=look, sample_top=sample_top, lic_short=E(lic_short), lic_text=lic_text,
           sections=sections_html, files=files_html, lightbox=LIGHTBOX,
           cw=900 if p["image"].endswith("/cover.webp") else 800, ch=1200 if p["image"].endswith("/cover.webp") else 800)
    out += shell_close(region, p.get("newsletterCampaign") or ("product_" + p["id"].replace("-", "_")), '<script defer src="/catalogue.js"></script>\n')
    return out


LIGHTBOX = ('<div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true" aria-label="Enlarged preview">'
            '<div class="lightbox__bar"><p class="lightbox__count" aria-live="polite"></p>'
            '<button type="button" class="lightbox__close" aria-label="Close enlarged preview">&times;</button></div>'
            '<div class="lightbox__stage"><button type="button" class="lightbox__nav lightbox__prev" aria-label="Previous page">&#8249;</button>'
            '<img alt=""><button type="button" class="lightbox__nav lightbox__next" aria-label="Next page">&#8250;</button></div>'
            '<p class="lightbox__cap"></p></div>')


def gallery_block(p):
    """Screenshot / preview gallery for adopted (existing) pages, e.g. the Pro app pages."""
    previews = p.get("previews") or []
    if not previews:
        return ""
    app = p["resourceType"] == "Teacher app"
    thumbs = "".join(
        '<li><button type="button" class="pp-thumb pp-thumb--wide" data-full="%s" data-alt="%s" aria-label="Enlarge: %s"><img src="%s" alt="%s" width="360" height="225" loading="lazy" decoding="async"></button></li>'
        % (E(x["src"]), E(x["alt"]), E(x["alt"]), E(x.get("thumb") or x["src"]), E(x["alt"])) for x in previews)
    d = p.get("details") or {}
    inc = ('<h2 class="pp-related-title">What you get with %s</h2><ul class="tick-list">%s</ul>' % (E(p["title"]), li(d["includes"]))) if d.get("includes") else ""
    return ('<div class="pp-shots"><h2 class="pp-related-title">%s</h2><p class="pp-look">%s Select one to enlarge it.</p>'
            '<ul class="pp-thumbs pp-thumbs--wide" aria-label="Screenshots (select to enlarge)">%s</ul>%s</div>') % (
        "Screenshots of %s" % E(p["title"]) if app else "Look inside",
        "Real screenshots of the downloadable app, taken in a web browser." if app else "Real pages from the resource.", thumbs, inc)


def generic_faq(p):
    us = p["_region"] == "us"
    if p["resourceType"] == "Teacher app":
        return [["How do I get the Pro version?", "Buy it on Gumroad and you get instant access by email. No account or subscription is needed."],
                ["Is there a free version?", "Yes. The free version stays free, and you can try it on this page before you decide."],
                ["Does it store pupil data online?" if not us else "Does it store student data online?", "No. Your work is saved in your own browser on your own device."]]
    return [["Is this a physical product?", "No. It is a digital download. After you pay on Gumroad you get the files straight away, and nothing is posted." if not us else "No. It is a digital download. After you pay on Gumroad you get the files right away, and nothing is mailed."],
            ["Can I share it with colleagues?" if not us else "Can I share it with other teachers?", "The single-teacher %s covers you and your own classes. Colleagues can buy their own copy." % REG[p["_region"]]["licence"]],
            ["What if I have a problem with my download?", "Email us through the contact page and we will sort it out. See our refunds page for details."]]


# ---------------------------------------------------------------- extras for adopted (existing) pages
def extras_block(p, items):
    r = REG[p["_region"]]
    rel = related(p, items)
    faq = "".join('<details class="pp-faq"><summary>%s</summary><p>%s</p></details>' % (E(q), E(a)) for q, a in ((p.get("details") or {}).get("faq") or []) + generic_faq(p))
    gal = gallery_block(p)
    callout = bundle_callout(p, items)
    return ("""<!--catalogue:extras:start--><section class="section catalogue-extras" aria-label="Buying information">
    <div class="container">
      """ + callout.replace("%", "%%") + gal + """
      <div class="pp-infobar">
        <div class="pp-panel"><h2>Price and tax</h2><p><strong>%(price)s</strong>, one-off payment. %(tax)s</p></div>
        <div class="pp-panel"><h2>Instant download</h2><p>Pay securely on Gumroad, our online store, and the download link appears straight away on screen and by email. Nothing is posted.</p></div>
        <div class="pp-panel"><h2>%(LicenceCap)s</h2><p>Single-teacher %(licence)s for all your own classes. Please don&rsquo;t share the files publicly; colleagues can buy their own copy.</p></div>
      </div>
      <div class="pp-faqs pp-faqs--compact"><h2>Questions</h2>%(faq)s</div>
      %(rel)s
      <p class="pp-shoplink"><a class="btn btn--ghost" href="%(shop)s">Browse the full shop</a></p>
    </div>
  </section>""" + ((LIGHTBOX + '<script defer src="/catalogue.js"></script>') if gal else "") + """<!--catalogue:extras:end-->""") % dict(price=E(money(p)), tax=E(tax_note(p)), licence=r["licence"], LicenceCap=r["licence"].capitalize(),
                                                    faq=faq, shop=r["shop"],
                                                    rel=('<h2 class="pp-related-title">You might also like</h2>' + grid(rel)) if rel else "")


def replace_block(text, name, content, anchor_before=None, fallback_before="</main>"):
    pat = re.compile(r"<!--catalogue:%s:start-->.*?<!--catalogue:%s:end-->" % (name, name), re.S)
    block = "<!--catalogue:%s:start-->%s<!--catalogue:%s:end-->" % (name, content, name) if not content.startswith("<!--catalogue:") else content
    if pat.search(text):
        return pat.sub(lambda m: block, text, count=1)
    for a in [anchor_before, fallback_before]:
        if a and a in text:
            i = text.index(a)
            return text[:i] + block + "\n  " + text[i:]
    return text


def adopt(p, items, report):
    f = page_file(p["url"])
    if "#" in p["url"] or not f.exists():
        return
    t = f.read_text(encoding="utf-8")
    orig = t
    t = replace_block(t, "extras", extras_block(p, items), anchor_before='<section class="section" id="newsletterCta"')
    has_ld = re.search(r'"@type"\s*:\s*"Product"', re.sub(r"<!--catalogue:ld:start-->.*?<!--catalogue:ld:end-->", "", t, flags=re.S))
    if not has_ld:
        t = replace_block(t, "ld", product_ld(p), fallback_before="</head>")
    if t != orig:
        f.write_text(t, encoding="utf-8")
        report.append("updated " + str(f.relative_to(ROOT)))


# ---------------------------------------------------------------- homepage sections
def home_sections(region, items, catlist):
    r = REG[region]
    live = [p for p in visible(items) if p.get("status") == "live"]
    # expired seasonal products (seasonalEnd in the past) stay in the shop but leave the homepage and New releases
    nw = newest([p for p in live if in_season(p)])
    shop = r["shop"]
    blocks = {}
    hero = ([p for p in nw if p.get("featured")] + [p for p in nw if not p.get("featured")])[:3]
    blocks["hero-art"] = '<div class="hero-art">%s</div>' % "".join(
        '<a class="hero-art__item hero-art__item--%d" href="%s"><img src="%s" alt="%s" width="400" height="400" %s></a>' % (
            i + 1, E(p["url"]), E(p["image"]), E(p["title"]), 'fetchpriority="high"' if i == 0 else 'loading="lazy"') for i, p in enumerate(hero))
    blocks["new-releases"] = grid(nw[:8])
    sets = [p for p in nw if "illustrated" in p["categories"]][:4]
    blocks["new-sets"] = grid(sets) if sets else ""
    val = [p for p in nw if "bundles" in p["categories"] or p.get("value")]
    val = sorted(val, key=lambda p: ("bundles" not in p["categories"], -(p.get("pages") or 0)))
    # one product per id, skip ones already shown as illustrated sets where possible
    shown = {p["id"] for p in sets}
    val = [p for p in val if p["id"] not in shown][:4] or val[:4]
    blocks["best-value"] = grid(val)
    plays = [p for p in nw if "plays" in p["categories"] and "bundles" not in p["categories"]]
    plays = sorted(plays, key=lambda p: p["title"])[:4]
    blocks["plays"] = grid(plays)
    blocks["count"] = str(len(live))
    return blocks


def update_home(region, items, catlist, report):
    r = REG[region]
    f = ROOT / r["home"]
    t = f.read_text(encoding="utf-8")
    orig = t
    for name, content in home_sections(region, items, catlist).items():
        pat = re.compile(r"(<!--catalogue:%s:start-->).*?(<!--catalogue:%s:end-->)" % (name, name), re.S)
        t = pat.sub(lambda m: m.group(1) + content + m.group(2), t)
    if t != orig:
        f.write_text(t, encoding="utf-8")
        report.append("updated " + r["home"])


# ---------------------------------------------------------------- us/store.js
def update_store(items, report):
    f = ROOT / "us/store.js"
    t = f.read_text(encoding="utf-8")
    m = re.search(r"(window\.TV_US_STORE\s*=\s*\{)(.*?)(\n\};)", t, re.S)
    if not m:
        report.append("WARNING us/store.js: TV_US_STORE object not found, not updated")
        return
    old = dict(re.findall(r'"([a-z0-9-]+)":\s*\{\s*price:\s*"[^"]*",\s*url:\s*"([^"]*)"', m.group(2)))
    rows, seen = [], set()
    for p in items:
        k = p.get("storeKey")
        if not k or k in seen:
            continue
        seen.add(k)
        url = p["buyUrl"] if p.get("status") == "live" else ""
        rows.append('  "%s": { price: "%.2f", url: "%s" }' % (k, float(p["price"]), url))
    for k, url in old.items():
        if k not in seen:
            report.append("WARNING us/store.js key %r is not in data/products-us.json (kept as it was)" % k)
            pm = re.search(r'"%s":\s*\{[^}]*\}' % re.escape(k), m.group(2))
            rows.append("  " + pm.group(0))
    body = "\n" + ",\n".join(rows) + "\n"
    nt = t[:m.start(2)] + body + t[m.end(2):]
    if nt != t:
        f.write_text(nt, encoding="utf-8")
        report.append("updated us/store.js")


# ---------------------------------------------------------------- sitemap
def update_sitemap(urls, report):
    f = ROOT / "sitemap.xml"
    t = f.read_text(encoding="utf-8")
    have = set(re.findall(r"<loc>([^<]+)</loc>", t))
    add = []
    for u, lastmod in urls:
        full = SITE + u.split("#")[0]
        if full not in have:
            add.append('  <url><loc>%s</loc><lastmod>%s</lastmod></url>' % (E(full), lastmod))
            have.add(full)
    if add:
        t = t.replace("</urlset>", "\n".join(add) + "\n</urlset>")
        f.write_text(t, encoding="utf-8")
        report.append("sitemap.xml: added %d URL(s)" % len(add))


def keep_prerender(new, old):
    """Carry the prerendered header/footer/newsletter markup of an existing file into regenerated HTML,
    so tools/prerender_static.py output is not thrown away on every run."""
    for cid in ("site-header", "site-footer", "newsletterCta"):
        m = re.search(r'(<(header|footer|section)\b[^>]*\bid="%s"[^>]*>)(.*?)(</\2>)' % cid, old, re.S)
        if m and "<!--prerendered-->" in m.group(3):
            new = re.sub(r'(<(header|footer|section)\b[^>]*\bid="%s"[^>]*>)\s*(</\2>)' % cid,
                         lambda n: n.group(1) + m.group(3) + n.group(3), new, count=1)
    return new


def write_generated(f, new, report):
    old = f.read_text(encoding="utf-8") if f.exists() else ""
    new = keep_prerender(new, old) if old else new
    if new != old:
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(new, encoding="utf-8")
        report.append("generated " + str(f.relative_to(ROOT)))


def main():
    global LANDING
    LANDING = load_landing()
    catlist = cats()
    report = []
    allitems = {}
    for region in ("uk", "us"):
        items = load(region)
        allitems[region] = items
        r = REG[region]
        (ROOT / r["index"]).write_text(shop_index(items), encoding="utf-8")
        write_generated(ROOT / r["shopfile"], shop_page(region, items, catlist), report)
        for p in visible(items):
            if p["page"] == "template":
                write_generated(page_file(p["url"]), product_page(p, items, catlist), report)
            elif p["page"] == "existing":
                adopt(p, items, report)
        update_home(region, items, catlist, report)
    update_store(allitems["us"], report)
    urls = [("/shop", TODAY), ("/us/shop", TODAY), ("/news", TODAY), ("/us/news", TODAY)]
    for region in ("uk", "us"):
        if not LANDING.get(region):
            continue
        hub = "/resources" if region == "uk" else "/us/resources"
        write_generated(page_file(hub), landing_hub(region, LANDING), report)
        urls.append((hub, TODAY))
        for pg in LANDING[region]:
            html_out, _ = landing_page(region, pg, allitems[region], LANDING)
            write_generated(page_file(pg["url"]), html_out, report)
            urls.append((pg["url"], TODAY))
    for region in ("uk", "us"):
        urls += [(p["url"], p["added"]) for p in visible(allitems[region]) if "#" not in p["url"]]
    update_sitemap(urls, report)
    n = {k: len(visible(v)) for k, v in allitems.items()}
    print("catalogue: %d UK and %d US products" % (n["uk"], n["us"]))
    for line in report:
        print(" -", line)


if __name__ == "__main__":
    main()
