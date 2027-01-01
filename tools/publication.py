#!/usr/bin/env python3
"""
Keep data/publication.json: one permanent record per product (UK and US kept separate).

    python3 tools/publication.py          # add records for new products, refresh platform status

Each record has:
  uid          permanent unique ID, e.g. TV-UK-0007 / TV-US-0012. Given once, never changed or reused.
  region, id   the catalogue region and id (the id is also the page slug)
  title, added, status
  platforms:
    site       {url, status}
    gumroad    {url, status}
    tes        {id, url, status, date}   from marketplace-distribution/status.json and tes-published.log
    pinterest  {status, date, note}       not-prepared | brief-ready | pin-image-prepared | posted
  removed      date the product left the catalogue (the record and its uid are kept)

The TES and Pinterest sources live outside the repo (default /workspace, or TV_PRODUCT_ROOT). When they
can't be found, the last known values are kept, so this is safe to run anywhere.
"""
import json, os, re, sys, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = Path(os.environ.get("TV_PRODUCT_ROOT", "/workspace"))
OUT = ROOT / "data/publication.json"
SITE = "https://theteachervault.com"
TODAY = datetime.date.today().isoformat()


def load_tes():
    tes = {}
    st = BASE / "marketplace-distribution/status.json"
    if st.exists():
        for p in json.loads(st.read_text(encoding="utf-8")).get("products", []):
            t = p.get("tes") or {}
            if p.get("region", "UK").upper() != "UK":
                continue
            m = re.search(r"-(\d{6,})$", t.get("listing_url") or "")
            tes[p["id"]] = {"id": m.group(1) if m else None, "url": t.get("listing_url"), "status": t.get("status"), "date": t.get("date")}
    log = BASE / "marketplace-distribution/tes-published.log"
    if log.exists():
        for line in log.read_text(encoding="utf-8").splitlines():
            date = line[:10]
            for pid, num in re.findall(r"([a-z0-9][a-z0-9-]+) (\d{6,})", line):
                rec = tes.setdefault(pid, {"status": "submitted"})
                if rec.get("status") in (None, "not-listed", "prepared"):
                    rec["status"] = "submitted"
                rec["id"] = num
                rec.setdefault("url", "https://www.tes.com/teaching-resource/-" + num)
                rec.setdefault("date", date)
    return tes


def load_pins():
    """Products with a prepared Pinterest pin image (from the daily pin folders). Nothing here means posted."""
    pins = {}
    d = BASE / "teachervault-daily/pinterest"
    if d.exists():
        for f in sorted(d.glob("*/pins.json")):
            try:
                for pin in json.loads(f.read_text(encoding="utf-8")):
                    m = re.search(r"/products/([a-z0-9-]+)/", json.dumps(pin))
                    if m:
                        region = "us" if "/us" in (pin.get("foot") or "") else "uk"
                        pins["%s:%s" % (region, m.group(1))] = {"status": "pin-image-prepared", "date": f.parent.name,
                                                                "note": "pin image in teachervault-daily/pinterest/%s" % f.parent.name}
            except Exception:
                pass
    posted = BASE / "teachervault-daily/pinterest-log.json"
    if posted.exists():
        try:
            for e in json.loads(posted.read_text(encoding="utf-8")):
                k = "%s:%s" % (e.get("region", "uk"), e.get("id"))
                if e.get("id") and e.get("status") == "posted":
                    pins[k] = {"status": "posted", "date": e.get("date"), "note": e.get("url")}
        except Exception:
            pass
    return pins


def main():
    data = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"records": {}}
    recs = data["records"]
    tes, pins = load_tes(), load_pins()
    have_sources = (BASE / "marketplace-distribution").exists()
    next_no = {}
    for r in recs.values():
        reg, n = r["uid"].split("-")[1], int(r["uid"].split("-")[2])
        next_no[reg] = max(next_no.get(reg, 0), n)
    seen, added = set(), 0
    for region in ("uk", "us"):
        items = json.loads((ROOT / ("data/products-%s.json" % region)).read_text(encoding="utf-8"))
        for p in sorted(items, key=lambda q: (q.get("added") or "9999", q["id"])):
            key = "%s:%s" % (region, p["id"])
            seen.add(key)
            r = recs.get(key)
            if not r:
                reg = region.upper()
                next_no[reg] = next_no.get(reg, 0) + 1
                r = recs[key] = {"uid": "TV-%s-%04d" % (reg, next_no[reg]), "region": region, "id": p["id"],
                                 "platforms": {"tes": {"status": "not-listed"}, "pinterest": {"status": "not-prepared"}}}
                added += 1
            r.pop("removed", None)
            r["title"] = p["title"]
            r["added"] = p.get("added")
            r["status"] = p.get("status")
            pl = r.setdefault("platforms", {})
            pl["site"] = {"url": SITE + p["url"], "status": p.get("status")}
            pl["gumroad"] = {"url": p.get("buyUrl") or None, "status": "live" if (p.get("buyUrl") and p.get("status") == "live") else "not-live"}
            if region == "uk" and p["id"] in tes:
                pl["tes"] = tes[p["id"]]
            elif region == "us":
                pl["tes"] = {"status": "not-applicable (TES listings are UK)"}
            elif have_sources and p["id"] not in tes:
                pl["tes"] = {"status": "not-listed"}
            pin = pins.get(key)
            cur = pl.get("pinterest", {}).get("status")
            if pin and cur != "posted":
                pl["pinterest"] = pin
            elif not pin and cur in (None, "not-prepared"):
                pl["pinterest"] = {"status": "brief-ready", "note": "pin brief in data/pinterest/pin-briefs-%s.md; not posted" % region}
    for key, r in recs.items():
        if key not in seen and not r.get("removed"):
            r["removed"] = TODAY
    data = {"note": "Made by tools/publication.py. uid values are permanent: never edit or reuse them.",
            "updated": TODAY, "records": dict(sorted(recs.items(), key=lambda kv: kv[1]["uid"]))}
    OUT.write_text(json.dumps(data, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print("publication: %d records (%d new)" % (len(recs), added))


if __name__ == "__main__":
    main()
