#!/usr/bin/env python3
"""
Check the product catalogue (data/products-uk.json, data/products-us.json).

    python3 scripts/validate-catalogue.py            # full check, including live Gumroad links and prices
    python3 scripts/validate-catalogue.py --offline  # skip the network checks
    python3 scripts/validate-catalogue.py --strict   # exit 1 if any ERROR is found (default: always exit 0)

It reports:
  ERROR    missing required fields, bad values, missing artwork/preview/sample files, missing product pages,
           UK item not in GBP or US item not in USD, broken purchase links, site price different from the
           live Gumroad price or currency, duplicate ids or URLs
  WARNING  generated files out of date (run python3 tools/build_catalogue.py), us/store.js out of sync,
           products with no page count or preview images, products missing from sitemap.xml

No packages needed (Python 3.8+). Netlify runs it on every build as a non-blocking report
(see netlify.toml); the output is in the deploy log.
"""
import json, re, sys, os, urllib.request, concurrent.futures
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build_catalogue as B  # noqa: E402

OFFLINE = "--offline" in sys.argv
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
    seen_ids, seen_urls = set(), set()
    for p in raw:
        p["_region"] = region
        pid = "%s:%s" % (region.upper(), p.get("id", "?"))
        for k in B.REQUIRED:
            if p.get(k) in (None, "", []):
                err("%s missing required field %r" % (pid, k))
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
            if isinstance(pr, dict) and pr.get("thumb") and not file_for(pr["thumb"]).exists():
                err("%s preview thumbnail %s not found" % (pid, pr["thumb"]))
            if isinstance(pr, dict) and not pr.get("alt"):
                err("%s preview %s has no alt text" % (pid, src))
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
        if status != 200:
            err("%s purchase link %s returned %s" % (pid, p["buyUrl"], status))
            continue
        if amt is None:
            warn("%s could not read the price on %s" % (pid, p["buyUrl"]))
            continue
        if cur and cur != p["currency"]:
            err("%s Gumroad currency is %s but the site says %s" % (pid, cur, p["currency"]))
        elif abs(amt - float(p["price"])) > 0.005:
            err("%s site price %s %s differs from the live Gumroad price %s %.2f" % (pid, p["currency"], p["price"], cur or "", amt))
        else:
            ok += 1
    return len(urls), ok


def main():
    uk = check_region("uk")
    us = check_region("us")
    check_store(us)
    nlinks = nok = 0
    if not OFFLINE:
        nlinks, nok = check_links(uk + us)
    print("Catalogue check: %d UK and %d US products" % (len(uk), len(us)))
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
