#!/usr/bin/env python3
"""
Make the product feeds and the ready-to-post Pinterest files from the catalogue.

    python3 tools/feeds.py

Writes:
  feed.xml, feed.json              UK new products (RSS 2.0 and JSON Feed 1.1), newest first
  us/feed.xml, us/feed.json        US new products
  data/pinterest/pins-uk.csv       Pinterest bulk-upload CSV (Title, Media URL, Pinterest board, Thumbnail,
  data/pinterest/pins-us.csv       Description, Link, Publish date, Keywords), one row per live product
  data/pinterest/pin-briefs-uk.md  human-readable pin briefs (title, description, alt text, link, image)
  data/pinterest/pin-briefs-us.md
  images/pins/<region>/<id>.jpg    pin image (JPEG copy of the cover) when Pillow is installed

Nothing is posted anywhere. The files are for a person to review and upload.
All wording comes from the catalogue (title, summary, level), so pins make no claims the product page doesn't.
"""
import csv, json, html, re, sys, datetime, io
from pathlib import Path
from email.utils import format_datetime

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import build_catalogue as B  # noqa: E402

try:
    from PIL import Image
except Exception:
    Image = None

BT = chr(96)
BOARDS = {
    "uk": {"science": "KS2 Science Resources", "english": "Primary English & SPaG", "maths": "Primary Maths Resources",
           "plays": "School Plays & Nativity Scripts", "productivity": "Teacher Tools & Productivity", "seasonal": "Seasonal Classroom Activities",
           "bundles": "Teacher Resource Bundles", "_": "The Teacher Vault"},
    "us": {"science": "Elementary Science (Grades 3-5)", "english": "Elementary ELA", "maths": "Elementary Math",
           "plays": "School Plays for Kids", "productivity": "Teacher Tools & Productivity", "seasonal": "Seasonal Classroom Activities",
           "bundles": "Teacher Resource Bundles", "_": "The Teacher Vault USA"},
}
ORDER = ["bundles", "plays", "science", "english", "maths", "productivity", "seasonal"]


def plain(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s or ""))).strip()


def board(p, region):
    for c in ORDER:
        if c in p["categories"]:
            return BOARDS[region][c]
    return BOARDS[region]["_"]


def pin_image(p, region):
    rel = "images/pins/%s/%s.jpg" % (region, p["id"])
    out = ROOT / rel
    src = ROOT / p["image"].lstrip("/")
    if not out.exists() or (src.exists() and src.stat().st_mtime > out.stat().st_mtime):
        if Image is None or not src.exists():
            return p["image"]
        out.parent.mkdir(parents=True, exist_ok=True)
        im = Image.open(src).convert("RGB")
        im.thumbnail((1000, 1500))
        im.save(out, "JPEG", quality=84, optimize=True, progressive=True)
    return "/" + rel


def pin_text(p, region):
    level = B.level_text(p).split(" (")[0]
    title = plain(p["title"])[:100]
    desc = "%s %s. %s" % (plain(p["summary"]), level, "Free sample available on the product page." if p.get("sample") else "")
    desc = (desc.strip() + " " + ("Instant download from The Teacher Vault." if region == "uk" else "Instant download from The Teacher Vault USA.")).strip()
    kw = [c for c in p["categories"]] + [p["subject"], level]
    link = "%s%s?utm_source=pinterest&utm_medium=social&utm_campaign=pin_%s" % (B.SITE, p["url"].split("#")[0], p["id"].replace("-", "_"))
    alt = "Cover of %s, a %s resource from The Teacher Vault" % (plain(p["title"]), p["resourceType"].lower())
    return title, desc[:500], ", ".join(dict.fromkeys(k for k in kw if k)), link, alt


def feeds(region, items):
    r = B.REG[region]
    live = sorted([p for p in items if p.get("status") == "live"], key=lambda p: (p.get("added") or "", p["id"]), reverse=True)[:40]
    base = "" if region == "uk" else "/us"
    title = r["brand"] + " — new resources"
    home = B.SITE + (base or "/")

    def dt(p):
        return datetime.datetime.strptime(p.get("added") or B.TODAY, "%Y-%m-%d").replace(hour=9, tzinfo=datetime.timezone.utc)
    rss_items = "".join(
        "<item><title>%s</title><link>%s</link><guid isPermaLink=\"true\">%s</guid><pubDate>%s</pubDate><description>%s</description></item>\n" % (
            B.E(plain(p["title"])), B.E(B.SITE + p["url"].split("#")[0]), B.E(B.SITE + p["url"].split("#")[0]), format_datetime(dt(p)),
            B.E("%s %s · %s" % (plain(p["summary"]), B.level_text(p), B.money(p)))) for p in live)
    rss = ('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>\n'
           '<title>%s</title><link>%s</link><description>New printable and digital resources from %s.</description><language>%s</language>'
           '<atom:link href="%s" rel="self" type="application/rss+xml"/>\n%s</channel></rss>\n') % (
        B.E(title), B.E(home), B.E(r["brand"]), r["lang"].lower(), B.E(B.SITE + base + "/feed.xml"), rss_items)
    jf = {"version": "https://jsonfeed.org/version/1.1", "title": title, "home_page_url": home, "feed_url": B.SITE + base + "/feed.json",
          "language": r["lang"], "items": [{"id": B.SITE + p["url"].split("#")[0], "url": B.SITE + p["url"].split("#")[0], "title": plain(p["title"]),
                                             "summary": plain(p["summary"]), "image": B.SITE + p["image"], "date_published": dt(p).isoformat(),
                                             "tags": p["categories"], "_price": {"amount": "%.2f" % float(p["price"]), "currency": p["currency"]}} for p in live]}
    return rss, json.dumps(jf, indent=1, ensure_ascii=False) + "\n"


def write(path, text, report):
    f = ROOT / path
    old = f.read_text(encoding="utf-8") if f.exists() else None
    if old != text:
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_text(text, encoding="utf-8")
        report.append("wrote " + path)


def main():
    report = []
    pf = ROOT / "data/publication.json"
    pub = json.loads(pf.read_text(encoding="utf-8"))["records"] if pf.exists() else {}
    for region in ("uk", "us"):
        items = B.load(region)
        rss, jf = feeds(region, items)
        base = "" if region == "uk" else "us/"
        write(base + "feed.xml", rss, report)
        write(base + "feed.json", jf, report)
        rows, briefs = [], []
        for p in sorted([p for p in items if p.get("status") == "live"], key=lambda p: (p.get("added") or "", p["id"]), reverse=True):
            rec = pub.get("%s:%s" % (region, p["id"]), {})
            pstat = rec.get("platforms", {}).get("pinterest", {}).get("status", "not-prepared")
            title, desc, kw, link, alt = pin_text(p, region)
            img = pin_image(p, region)
            rows.append([title, B.SITE + img, board(p, region), "", desc, link, "", kw])
            briefs.append("## %s\n\n%s%s%s · %s · Pinterest status: **%s**\n\n- **Pin title:** %s\n- **Description:** %s\n- **Alt text:** %s\n- **Link:** %s\n- **Image:** %s%s\n- **Suggested board:** %s\n- **Keywords:** %s\n"
                          % (plain(p["title"]), BT, rec.get("uid", "?"), BT, B.money(p), pstat, title, desc, alt, link, B.SITE, img, board(p, region), kw))
        buf = io.StringIO()
        w = csv.writer(buf, lineterminator="\n")
        w.writerow(["Title", "Media URL", "Pinterest board", "Thumbnail", "Description", "Link", "Publish date", "Keywords"])
        w.writerows(rows)
        write("data/pinterest/pins-%s.csv" % region, buf.getvalue(), report)
        head = ("# Pinterest pin briefs (%s)\n\nReady-to-post briefs made by tools/feeds.py from the catalogue. Nothing here has been posted automatically. "
                "Check each pin before posting, then record it as posted in data/publication.json (platforms.pinterest.status = posted).\n\n" % region.upper())
        write("data/pinterest/pin-briefs-%s.md" % region, head + "\n".join(briefs), report)
    for line in report:
        print(" -", line)
    print("feeds: done")


if __name__ == "__main__":
    main()
