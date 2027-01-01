#!/usr/bin/env python3
"""
Check the product catalogue (data/products-uk.json, data/products-us.json).

    python3 scripts/validate-catalogue.py --strict            # full check, incl. live Gumroad links and prices
    python3 scripts/validate-catalogue.py --strict --offline  # no network (Gumroad checks skipped)
    python3 scripts/validate-catalogue.py                     # report only, always exit 0

This is the BLOCKING pre-publish check. Netlify runs it with --strict on every build (netlify.toml), so
any ERROR stops the deploy. tools/publish.py runs it too.

ERROR (blocks publishing)
  - missing required fields or bad values; duplicate ids, URLs/slugs or titles (per region)
  - UK product not in GBP or US product not in USD; product page not showing the catalogue price in the
    right currency; UK page missing the ex-VAT note or showing the wrong VAT-inclusive figure
  - missing cover, preview or thumbnail artwork, missing free sample, missing product page
  - a live product without a Gumroad link, or a Gumroad link that returns 404/410 (online mode)
  - broken internal links anywhere on the site
  - claims that don't match the product's real files, where data/product-files.json (tools/scan_files.py)
    knows them: "audio" with no audio files, a page count that matches none of the PDFs, "low-ink"
    with no low-ink file, A4/Letter paper claims that contradict the PDFs
  - a product with no publication record / permanent uid (run tools/publication.py)
WARNING (reported, never blocks)
  - catalogue price different from the live Gumroad price (Gumroad can lag; check it by hand)
  - network problems reaching Gumroad; generated files out of date; missing sitemap entries

No packages needed (Python 3.8+).
"""
import json, re, sys, os, urllib.request, concurrent.futures
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build_catalogue as B  # noqa: E402

OFFLINE = "--offline" in sys.argv or os.environ.get("TV_VALIDATE_OFFLINE") == "1"
STRICT = "--strict" in sys.argv
errors, warnings = [], []
err = lambda m: errors.append(m)
warn = lambda m: warnings.append(m)

CAT_IDS = {c["id"] for c in B.cats()}
UK_YEARS = set(B.UK_YEARS)
US_GRADES = set(B.US_GRADES)


def file_for(url_path):
    return ROOT / url_path.lstrip("/")


def check_region(region):
    r = B.REG[region]
    raw = json.loads((ROOT / r["data"]).read_text(encoding="utf-8"))
    seen_ids, seen_urls, seen_titles = set(), set(), set()
    for p in raw:
        p["_region"] = region
        pid = "%s:%s" % (region.upper(), p.get("id", "?"))
        for k in B.REQUIRED:
            if p.get(k) in (None, "", []):
                err("%s missing required field %r" % (pid, k))
        t = (p.get("title") or "").strip().lower()
        if t and t in seen_titles:
            err("%s duplicate title %r (another %s product uses it)" % (pid, p.get("title"), region.upper()))
        seen_titles.add(t)
        if p.get("id") in seen_ids:
            err("%s duplicate id" % pid)
        seen_ids.add(p.get("id"))
        u = (p.get("url") or "").split("#")[0]
        if u in seen_urls and "#" not in (p.get("url") or ""):
            err("%s duplicate url %s" % (pid, u))
        seen_urls.add(u)
        if p.get("status") not in ("live", "coming-soon", "hidden"):
            err("%s status must be live, coming-soon or hidden" % pid)
        if p.get("currency") != r["cur"]:
            err("%s is priced in %s but the %s shop uses %s" % (pid, p.get("currency"), region.upper(), r["cur"]))
        try:
            if float(p.get("price")) <= 0:
                err("%s price must be above zero" % pid)
        except (TypeError, ValueError):
            err("%s price %r is not a number" % (pid, p.get("price")))
        if region == "us" and not u.startswith("/us/"):
            err("%s US product URL must start with /us/" % pid)
        if region == "uk" and u.startswith("/us/"):
            err("%s UK product URL must not start with /us/" % pid)
        for c in p.get("categories") or []:
            if c not in CAT_IDS:
                err("%s unknown category %r (add it to data/categories.json)" % (pid, c))
        if p.get("page") not in ("existing", "template"):
            err("%s page must be 'existing' or 'template'" % pid)
        if p.get("status") != "hidden":
            pf = B.page_file(p.get("url") or "/")
            if not pf.exists():
                err("%s product page %s does not exist%s" % (pid, pf.relative_to(ROOT), " (run tools/build_catalogue.py)" if p.get("page") == "template" else ""))
        img = p.get("image") or ""
        if img and not file_for(img).exists():
            err("%s cover image %s not found" % (pid, img))
        for pr in p.get("previews") or []:
            src = pr.get("src") if isinstance(pr, dict) else pr
            if not file_for(src).exists():
                err("%s preview image %s not found" % (pid, src))
            if isinstance(pr, dict) and not pr.get("thumb"):
                warn("%s preview %s has no separate thumbnail (the full image is used)" % (pid, src))
            if isinstance(pr, dict) and pr.get("thumb") and not file_for(pr["thumb"]).exists():
                err("%s preview thumbnail %s not found" % (pid, pr["thumb"]))
            if isinstance(pr, dict) and not pr.get("alt"):
                err("%s preview %s has no alt text" % (pid, src))
        if p.get("page") == "template" and p.get("status") in ("live", "coming-soon") and not p.get("previews"):
            err("%s template product page needs at least one preview image (cover + thumbnails)" % pid)
        if p.get("sample") and not file_for(p["sample"]).exists():
            err("%s free sample %s not found" % (pid, p["sample"]))
        if p.get("status") == "live":
            bu = p.get("buyUrl") or ""
            if not re.match(r"^https://[a-z0-9-]+\.gumroad\.com/l/[A-Za-z0-9_-]+$", bu):
                err("%s live product needs a Gumroad buyUrl (https://....gumroad.com/l/...), got %r" % (pid, bu))
        if region == "uk":
            for y in p.get("years") or []:
                if y not in UK_YEARS:
                    err("%s unknown year %r" % (pid, y))
            for k in p.get("keyStages") or []:
                if k not in B.UK_LEVELS:
                    err("%s unknown key stage %r" % (pid, k))
        else:
            for g in p.get("grades") or []:
                if g not in US_GRADES:
                    err("%s unknown grade %r" % (pid, g))
            for k in p.get("gradeBands") or []:
                if k not in B.US_BANDS:
                    err("%s unknown grade band %r" % (pid, k))
            if p.get("status") != "hidden" and not p.get("storeKey"):
                warn("%s has no storeKey, so us/store.js will not know its Buy link" % pid)
        if p.get("resourceType") != "Teacher app" and not p.get("pages") and "bundles" not in (p.get("categories") or []) and "plays" not in (p.get("categories") or []):
            warn("%s has no page count" % pid)
        if not p.get("previews"):
            warn("%s has no preview images" % pid)
        for b in p.get("bundle") or []:
            if b not in {q.get("id") for q in raw}:
                err("%s bundle lists unknown product %r" % (pid, b))
    # generated output freshness
    items = [dict(x) for x in raw]
    idx = ROOT / r["index"]
    if not idx.exists() or idx.read_text(encoding="utf-8") != B.shop_index(items):
        warn("%s is out of date: run python3 tools/build_catalogue.py" % r["index"])
    sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    for p in items:
        if p.get("status") in ("live", "coming-soon") and "#" not in p["url"] and (B.SITE + p["url"]) + "<" not in sm:
            warn("%s:%s is not in sitemap.xml (run tools/build_catalogue.py)" % (region.upper(), p["id"]))
    return items


def check_store(us_items):
    t = (ROOT / "us/store.js").read_text(encoding="utf-8")
    store = dict((k, (p, u)) for k, p, u in re.findall(r'"([a-z0-9-]+)":\s*\{\s*price:\s*"([^"]*)",\s*url:\s*"([^"]*)"', t))
    for p in us_items:
        k = p.get("storeKey")
        if not k or p.get("status") == "hidden":
            continue
        if k not in store:
            warn("us/store.js has no entry for %r: run tools/build_catalogue.py" % k)
        else:
            sp, su = store[k]
            if abs(float(sp) - float(p["price"])) > 0.001 or (p.get("status") == "live" and su != p.get("buyUrl")):
                warn("us/store.js entry %r differs from the catalogue: run tools/build_catalogue.py" % k)


def gumroad(url):
    req = urllib.request.Request(url, headers={"User-Agent": "TeacherVaultCatalogueCheck/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = resp.read(600000).decode("utf-8", "ignore")
            status = resp.status
    except urllib.error.HTTPError as e:
        return e.code, None, None
    except Exception as e:  # network trouble
        return "error: %s" % e.__class__.__name__, None, None
    amt = re.search(r'product:price:amount"\s+content="([0-9.]+)"', body)
    cur = re.search(r'product:price:currency"\s+content="([A-Z]{3})"', body)
    return status, (float(amt.group(1)) if amt else None), (cur.group(1) if cur else None)


def check_links(items):
    live = [p for p in items if p.get("status") == "live" and p.get("buyUrl")]
    urls = sorted({p["buyUrl"] for p in live})
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as ex:
        res = dict(zip(urls, ex.map(gumroad, urls)))
    ok = 0
    for p in live:
        pid = "%s:%s" % (p["_region"].upper(), p["id"])
        status, amt, cur = res[p["buyUrl"]]
        if status in (404, 410):
            err("%s purchase link %s returned %s (product missing on Gumroad)" % (pid, p["buyUrl"], status))
            continue
        if status != 200:
            warn("%s could not check %s (%s)" % (pid, p["buyUrl"], status))
            continue
        if amt is None:
            warn("%s could not read the price on %s" % (pid, p["buyUrl"]))
            continue
        if cur and cur != p["currency"]:
            err("%s Gumroad currency is %s but the site says %s" % (pid, cur, p["currency"]))
        elif abs(amt - float(p["price"])) > 0.005:
            warn("%s site price %s %s differs from the live Gumroad price %s %.2f (price check is a warning only)" % (pid, p["currency"], p["price"], cur or "", amt))
        else:
            ok += 1
    return len(urls), ok


# ---------------------------------------------------------------- page, claims, links, records
def check_pages(items):
    for p in items:
        if p.get("status") not in ("live", "coming-soon"):
            continue
        pid = "%s:%s" % (p["_region"].upper(), p["id"])
        f = B.page_file(p["url"])
        if not f.exists():
            continue
        t = f.read_text(encoding="utf-8", errors="ignore")
        if "#" in p["url"]:
            continue
        main = re.search(r"<main\b.*?</main>", t, re.S)
        t = re.sub(r"<script.*?</script>", "", main.group(0) if main else t, flags=re.S)
        price = B.money(p)
        if p.get("page") == "existing" and "catalogue:extras" not in (main.group(0) if main else ""):
            continue  # standalone app file: no price block to check
        if p.get("status") == "live" and price not in t:
            err("%s page %s does not show the catalogue price %s" % (pid, f.relative_to(ROOT), price))
        if p["_region"] == "uk":
            if "$" + ("%.2f" % float(p["price"])) in t and "£" + ("%.2f" % float(p["price"])) not in t:
                err("%s UK page shows a dollar price" % pid)
            if p.get("page") == "template":
                inc = "£%.2f including VAT" % (float(p["price"]) * 1.2)
                if inc not in t:
                    err("%s UK page is missing the ex-VAT note with %s" % (pid, inc))
        else:
            if "£" in t and p.get("page") == "template":
                err("%s US page shows a pound sign" % pid)
            if "including VAT" in t:
                err("%s US page mentions VAT" % pid)


def claim_text(p):
    d = p.get("details") or {}
    parts = [p.get("title"), p.get("summary"), p.get("format"), json.dumps(p.get("seo") or {}), json.dumps(d)]
    return " ".join(x for x in parts if x)


def check_claims(items):
    mf = ROOT / "data/product-files.json"
    manifest = json.loads(mf.read_text(encoding="utf-8")).get("products", {}) if mf.exists() else {}
    checked = 0
    for p in items:
        key = "%s:%s" % (p["_region"], p["id"])
        pid = key.upper().split(":")[0] + ":" + p["id"]
        text = claim_text(p)
        m = manifest.get(key)
        if re.search(r"(teacher|expert|specialist)[- ](reviewed|checked|approved|tested)|reviewed by (a|an|our|qualified|experienced)|and reviewed by", text, re.I):
            err("%s copy claims a human review or check; remove it unless a named person really did it" % pid)
        if re.search(r"\baudio\b|\bmp3\b|backing tracks? (are )?included", text, re.I) and not re.search(r"no backing tracks", text, re.I):
            if not m or not m.get("audio"):
                err("%s copy mentions audio, but no audio file is recorded for it in data/product-files.json" % pid)
        if not m:
            continue
        checked += 1
        pdfs = [f for f in m["files"] if f.get("type") == "pdf" and f.get("pages")]
        if p.get("pages") and pdfs and not p.get("bundle"):
            counts = {f["pages"] for f in pdfs}
            if p["pages"] not in counts and p["pages"] != sum(f["pages"] for f in pdfs if not re.search(r"low[-_ ]?ink", f["name"], re.I)):
                err("%s says %d pages, but its PDFs have %s pages" % (pid, p["pages"], sorted(counts)))
        if p.get("lowInk") and not m.get("lowInk") and not p.get("bundle"):
            err("%s claims a low-ink version, but no low-ink file was found" % pid)
        papers = {f.get("paper") for f in pdfs if f.get("paper") in ("A4", "Letter")}
        fmt = (p.get("format") or "") + " " + (p.get("summary") or "")
        if re.search(r"\bA4\b", fmt) and papers == {"Letter"}:
            err("%s says A4, but its PDFs are US Letter" % pid)
        if re.search(r"\bLetter\b", fmt) and papers == {"A4"}:
            err("%s says US Letter, but its PDFs are A4" % pid)
        mm = re.search(r"\b(\d+) (?:separate )?PDFs?\b", text)
        if mm and m.get("pdfCount") and int(mm.group(1)) not in (m["pdfCount"], m["pdfCount"] // 2):
            warn("%s copy says %s PDFs; %d PDF files found" % (pid, mm.group(1), m["pdfCount"]))
    return checked


def check_records(items):
    pf = ROOT / "data/publication.json"
    recs = json.loads(pf.read_text(encoding="utf-8")).get("records", {}) if pf.exists() else {}
    uids = [r.get("uid") for r in recs.values()]
    if len(uids) != len(set(uids)):
        err("data/publication.json has duplicate uid values")
    for p in items:
        if "%s:%s" % (p["_region"], p["id"]) not in recs:
            err("%s:%s has no publication record / uid (run python3 tools/publication.py or tools/publish.py)" % (p["_region"].upper(), p["id"]))


def check_site_links():
    """Every internal href/src on every page must point at a real file (Netlify pretty URLs)."""
    redirects = []
    toml = (ROOT / "netlify.toml").read_text(encoding="utf-8") if (ROOT / "netlify.toml").exists() else ""
    redirects += re.findall(r'from\s*=\s*"([^"]+)"', toml)
    if (ROOT / "_redirects").exists():
        redirects += [l.split()[0] for l in (ROOT / "_redirects").read_text().splitlines() if l.strip() and not l.startswith("#")]
    redirects = [r for r in redirects if r != "/*"]
    from urllib.parse import unquote
    import html as H
    cache = {}

    def exists(u):
        u = H.unescape(u.split("#")[0].split("?")[0])
        if u in cache:
            return cache[u]
        ok = True
        if u and u != "/" and not u.startswith("/api/"):
            q = unquote(u.lstrip("/"))
            ok = (ROOT / q).is_file() or (ROOT / (q.rstrip("/") + ".html")).is_file() or (ROOT / q / "index.html").is_file() or \
                any(r == u or r.rstrip("/") == u.rstrip("/") or (r.endswith("*") and u.startswith(r[:-1])) for r in redirects)
        cache[u] = ok
        return ok
    broken = {}
    skip = ("node_modules/", "downloads/", ".git/", "netlify/")
    files = [f for f in ROOT.rglob("*.html") if not str(f.relative_to(ROOT)).startswith(skip)]
    for f in files:
        t = f.read_text(encoding="utf-8", errors="ignore")
        t = re.sub(r"<script\b(?![^>]*src)[^>]*>.*?</script>", "", t, flags=re.S)
        t = re.sub(r"<!--.*?-->", "", t, flags=re.S)
        for u in re.findall(r'(?:href|src|data-full)="(/[^"/][^"]*|/)"', t):
            if not exists(u):
                broken.setdefault(u, []).append(str(f.relative_to(ROOT)))
    for u, fs in sorted(broken.items()):
        err("broken internal link %s (on %s%s)" % (u, ", ".join(fs[:3]), " and %d more" % (len(fs) - 3) if len(fs) > 3 else ""))
    return len(files)


def main():
    uk = check_region("uk")
    us = check_region("us")
    check_store(us)
    check_pages(uk + us)
    nclaims = check_claims(uk + us)
    check_records(uk + us)
    npages = check_site_links()
    nlinks = nok = 0
    if not OFFLINE:
        nlinks, nok = check_links(uk + us)
    print("Catalogue check: %d UK and %d US products" % (len(uk), len(us)))
    print("Claims checked against real files for %d products; internal links checked on %d pages" % (nclaims, npages))
    if not OFFLINE:
        print("Gumroad: %d purchase links checked, %d products match the live price and currency" % (nlinks, nok))
    for m in errors:
        print("ERROR   " + m)
    for m in warnings:
        print("WARNING " + m)
    print("%d error(s), %d warning(s)" % (len(errors), len(warnings)))
    sys.exit(1 if (STRICT and errors) else 0)


if __name__ == "__main__":
    main()
