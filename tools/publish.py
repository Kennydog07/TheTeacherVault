#!/usr/bin/env python3
"""
One-command publish: run this after adding or changing a catalogue entry.

    python3 tools/publish.py                  # everything, with live Gumroad checks
    python3 tools/publish.py --offline        # no network (Gumroad link/price checks skipped)
    python3 tools/publish.py --no-prerender   # skip the headless-browser header/footer bake (faster)
    python3 tools/publish.py --no-scan        # don't rescan the product files folder

Steps (stops at the first failure and exits non-zero):
  1. tools/scan_files.py       record each product's real files (pages, paper size, audio, low-ink)
  2. tools/publication.py      permanent uid + publication record for every product (data/publication.json)
  3. tools/build_catalogue.py  product pages, shop + filters (data/shop-*.json), homepage New releases and
                               sections, related products, bundle savings, topic landing pages, us/store.js,
                               sitemap.xml and all JSON-LD structured data
  4. tools/feeds.py            RSS + JSON feeds, Pinterest bulk CSV, pin briefs and pin images (NOT posted)
  5. tools/prerender_static.py bake the header/footer into the HTML for crawlers (needs Playwright + Chrome)
  6. scripts/validate-catalogue.py --strict   BLOCKING pre-publish validator
  7. tools/qa.py               educational QA report (qa/qa-report.md); never blocks, never claims human review

Nothing is posted to Pinterest, Gumroad or TES. Commit, open a PR and merge as usual; Netlify runs the
validator again and will not deploy if it fails.
"""
import subprocess, sys, time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
args = sys.argv[1:]


def run(label, cmd, required=True):
    t = time.time()
    print("\n== %s" % label, flush=True)
    r = subprocess.run([sys.executable] + cmd, cwd=ROOT)
    print("   (%s, %.0fs)" % ("ok" if r.returncode == 0 else "FAILED", time.time() - t), flush=True)
    if r.returncode != 0 and required:
        print("\nPUBLISH STOPPED at: %s. Fix the problem above and run tools/publish.py again." % label)
        sys.exit(r.returncode)
    return r.returncode


def main():
    if "--no-scan" not in args:
        run("1/7 scan product files", ["tools/scan_files.py"])
    run("2/7 publication records", ["tools/publication.py"])
    run("3/7 build catalogue pages", ["tools/build_catalogue.py"])
    run("4/7 feeds and Pinterest files", ["tools/feeds.py"])
    if "--no-prerender" not in args:
        run("5/7 prerender header/footer", ["tools/prerender_static.py"])
    v = ["scripts/validate-catalogue.py", "--strict"] + (["--offline"] if "--offline" in args else [])
    run("6/7 validator (blocking)", v)
    run("7/7 educational QA", ["tools/qa.py"], required=False)
    print("\nPUBLISH READY: all blocking checks passed. Review qa/qa-report.md and data/pinterest/, then commit and open a PR.")


if __name__ == "__main__":
    main()
