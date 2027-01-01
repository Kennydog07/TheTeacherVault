#!/usr/bin/env python3
"""
Build data/product-files.json: a manifest of the files each product actually ships with.

    python3 tools/scan_files.py                 # scan the default product folders (see SOURCES below)
    python3 tools/scan_files.py --root /path    # product folders live somewhere else

The product PDFs, ZIPs and apps are NOT in this repo (they live in the production folders on the
build machine, by default under /workspace). This script records what it finds, so the validator
(scripts/validate-catalogue.py) can check claims such as "audio", page counts and file counts on any
machine, including the Netlify build. Products whose files can't be found keep their previous entry;
products never found are simply "not checkable".

For each product it records every file (also files inside ZIPs): name, type, size in bytes,
PDF page count and PDF paper size (A4 / Letter / other), plus summary flags: audio, lowInk, pdfCount.
Needs pypdf (pip install pypdf). Without it, PDF pages/sizes are left out.
"""
import json, sys, os, io, re, zipfile, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = Path(sys.argv[sys.argv.index("--root") + 1]) if "--root" in sys.argv else Path(os.environ.get("TV_PRODUCT_ROOT", "/workspace"))
OUT = ROOT / "data/product-files.json"
try:
    from pypdf import PdfReader
except Exception:  # pragma: no cover
    PdfReader = None

AUDIO = {".mp3", ".m4a", ".wav", ".ogg", ".aac", ".flac"}
KIND = {".pdf": "pdf", ".zip": "zip", ".docx": "docx", ".pptx": "pptx", ".txt": "txt", ".html": "html", ".htm": "html",
        ".png": "image", ".jpg": "image", ".jpeg": "image", ".webp": "image"}


def paper(w, h):
    w, h = sorted((float(w), float(h)))
    if abs(w - 595) < 6 and abs(h - 842) < 6:
        return "A4"
    if abs(w - 612) < 6 and abs(h - 792) < 6:
        return "Letter"
    if abs(w - 720) < 30 and abs(h - 1280) < 60 or abs(w - 540) < 10 and abs(h - 960) < 10 or abs(h / w - 16 / 9) < 0.02:
        return "16:9 slides"
    return "%dx%dpt" % (round(w), round(h))


def pdf_info(data):
    if PdfReader is None:
        return {}
    try:
        r = PdfReader(io.BytesIO(data))
        box = r.pages[0].mediabox
        return {"pages": len(r.pages), "paper": paper(box.width, box.height)}
    except Exception as e:
        return {"error": "unreadable PDF (%s)" % e.__class__.__name__}


def describe(name, data, inside=None):
    ext = os.path.splitext(name)[1].lower()
    d = {"name": (inside + "/" if inside else "") + name, "type": "audio" if ext in AUDIO else KIND.get(ext, ext.lstrip(".") or "other"), "bytes": len(data)}
    if ext == ".pdf":
        d.update(pdf_info(data))
    return d


def scan_path(p):
    files = []
    paths = [p] if p.is_file() else sorted(x for x in p.rglob("*") if x.is_file())
    for f in paths:
        data = f.read_bytes()
        rel = f.name if p.is_file() else str(f.relative_to(p))
        files.append(describe(rel, data))
        if f.suffix.lower() == ".zip":
            try:
                z = zipfile.ZipFile(io.BytesIO(data))
                for n in z.namelist():
                    if n.endswith("/"):
                        continue
                    files.append(describe(os.path.basename(n), z.read(n), inside=f.name + ":" + os.path.dirname(n)))
            except zipfile.BadZipFile:
                files[-1]["error"] = "bad zip"
    return files


def sources(region, p, uk_ids):
    """Folders that hold the customer files for one product, most specific first."""
    i = p["id"]
    c = []
    md = BASE / "marketplace-distribution" / i / "files"
    daily = BASE / "teachervault-daily/products" / i
    if region == "uk" or i not in uk_ids:
        c.append(md)
    for sub in ("customer-download", "output"):
        if region == "us" or i not in US_ONLY:
            c.append(daily / sub)
    if region == "us" and "plays" in p["categories"] and "bundles" not in p["categories"]:
        slug = p["url"].rstrip("/").split("/")[-1]
        stage = BASE / "phase2/bundle-build/stage/us-school-plays-bundle"
        if stage.exists():
            c += [f for f in stage.rglob(slug + "-us.pdf")]
    if p.get("bundle"):
        slug = (p.get("buyUrl") or "").split("/l/")[-1]
        for d in (BASE / "phase2/bundles").glob("*"):
            if d.is_dir() and (d.name.endswith(slug) or slug.endswith(d.name.split("-", 1)[-1])):
                c += sorted(d.glob("*.zip"))
    return [x for x in c if x.exists() and (x.is_file() or any(x.iterdir()))]


US_ONLY = set()


def main():
    global US_ONLY
    cat = {r: json.loads((ROOT / ("data/products-%s.json" % r)).read_text(encoding="utf-8")) for r in ("uk", "us")}
    uk_ids = {p["id"] for p in cat["uk"]}
    US_ONLY = {p["id"] for p in cat["us"]} - uk_ids
    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {"products": {}}
    out = {"generated": datetime.date.today().isoformat(),
           "note": "Made by tools/scan_files.py from the production folders. Do not edit by hand.",
           "products": {}}
    found = missing = 0
    for region in ("uk", "us"):
        for p in cat[region]:
            key = "%s:%s" % (region, p["id"])
            src = sources(region, p, uk_ids)
            if not src:
                if key in old.get("products", {}):
                    out["products"][key] = old["products"][key]
                missing += 1
                continue
            src = src[:1] if src[0].is_dir() else src  # first folder wins; loose files are combined
            files = []
            for s in src:
                files += scan_path(s)
            pdfs = [f for f in files if f["type"] == "pdf" and ":" not in f["name"]]
            out["products"][key] = {
                "source": [str(s.relative_to(BASE)) if str(s).startswith(str(BASE)) else str(s) for s in src],
                "scanned": datetime.date.today().isoformat(),
                "audio": any(f["type"] == "audio" for f in files),
                "lowInk": any(re.search(r"low[-_ ]?ink", f["name"], re.I) for f in files),
                "pdfCount": len(pdfs),
                "files": files,
            }
            found += 1
    OUT.write_text(json.dumps(out, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
    print("product-files: %d products scanned, %d without local files (kept previous entry if any)" % (found, missing))


if __name__ == "__main__":
    main()
