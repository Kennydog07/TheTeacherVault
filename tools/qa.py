#!/usr/bin/env python3
"""
Educational QA: automated checks on each product's real files and product-page copy.

    python3 tools/qa.py                 # all products -> qa/qa-report.md and qa/qa-report.json
    python3 tools/qa.py --id y1-weekly-spellings --region uk   # one product
    python3 tools/qa.py --strict        # exit 1 if any product "needs human review" (not used by default)

See QA.md for the full checklist. Every product ends with exactly one of:
  "automated checks passed"  - every automated check below passed. The items on the manual checklist
                               (QA.md) are NOT verified by this script.
  "needs human review"       - at least one automated check flagged something, listed with the reason.
This script never records or claims that a person has reviewed anything.

Automated checks (where the product's files are available; see data/product-files.json):
  answers      answer key / mark scheme pages present (worksheets, papers, toolkits, diagrams)
  curriculum   curriculum references present (UK: National Curriculum / year / key stage; US: CCSS / NGSS codes)
  spelling     US spellings on UK products and UK spellings on US products (PDF text and product page)
  levels       differentiation levels present (e.g. Support / Core / Stretch or Challenge)
  readability  Flesch-Kincaid grade of the PDF text compared with the target age
  artwork      no "hand-painted"/"hand-drawn" claims; preview images have alt text; labelling sets have keys
  print        paper size matches the region (UK A4, US Letter); text not too close to the page edge;
               low-ink file present and the same length as the colour file when low-ink is claimed
Needs poppler-utils (pdftotext) for PDF checks; without it only the page-copy checks run.
"""
import json, os, re, sys, subprocess, shutil, html, datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BASE = Path(os.environ.get("TV_PRODUCT_ROOT", "/workspace"))
sys.path.insert(0, str(ROOT / "tools"))
import build_catalogue as B  # noqa: E402

HAVE_PDFTOTEXT = shutil.which("pdftotext") is not None
# word pairs: (US, UK). Only unambiguous spellings.
PAIRS = [("color", "colour"), ("colors", "colours"), ("colored", "coloured"), ("coloring", "colouring"), ("favorite", "favourite"),
         ("behavior", "behaviour"), ("organize", "organise"), ("organized", "organised"), ("organizer", "organiser"),
         ("center", "centre"), ("centers", "centres"), ("labeling", "labelling"), ("labeled", "labelled"), ("gray", "grey"),
         ("recognize", "recognise"), ("realize", "realise"), ("analyze", "analyse"), ("theater", "theatre"), ("neighbor", "neighbour"),
         ("honor", "honour"), ("humor", "humour"), ("traveled", "travelled"), ("canceled", "cancelled"), ("catalog", "catalogue"),
         ("defense", "defence"), ("mom", "mum"), ("math", "maths"), ("practicing", "practising"), ("summarize", "summarise"),
         ("memorize", "memorise"), ("apologize", "apologise"), ("jewelry", "jewellery"), ("aluminum", "aluminium"), ("odor", "odour"),
         ("flavor", "flavour"), ("vapor", "vapour"), ("fulfill", "fulfil"), ("enrollment", "enrolment"), ("pajamas", "pyjamas")]
US_WORDS = {a for a, b in PAIRS}
UK_WORDS = {b for a, b in PAIRS}
TEACHING_TYPES = re.compile(r"worksheet|paper|toolkit|test|diagram|comprehension|passage|review|packet|spelling|pack|gap finder|mysteries", re.I)


def pdf_text(path, first=None, last=None, bbox=False):
    if not HAVE_PDFTOTEXT:
        return ""
    cmd = ["pdftotext", "-q", "-enc", "UTF-8"]
    if first:
        cmd += ["-f", str(first), "-l", str(last or first)]
    if bbox:
        cmd += ["-bbox"]
    try:
        return subprocess.run(cmd + [str(path), "-"], capture_output=True, text=True, timeout=120).stdout
    except Exception:
        return ""


def fk_grade(text):
    sents = [s for s in re.split(r"[.!?]+\s", text) if len(s.split()) >= 5]
    words = [w for s in sents for w in re.findall(r"[A-Za-z']+", s)]
    if len(words) < 150:
        return None

    def syl(w):
        w = w.lower()
        n = len(re.findall(r"[aeiouy]+", w))
        if w.endswith("e") and n > 1:
            n -= 1
        return max(1, n)
    return round(0.39 * len(words) / len(sents) + 11.8 * sum(syl(w) for w in words) / len(words) - 15.59, 1)


def target_grade(p):
    if p["_region"] == "uk":
        ys = [int(y.split()[-1]) for y in (p.get("years") or []) if y.startswith("Year")]
        return (max(ys) - 1) if ys else None
    gs = [0 if g == "K" else int(g) for g in (p.get("grades") or [])]
    return max(gs) if gs else None


def spelling_hits(text, region):
    bad = UK_WORDS if region == "us" else US_WORDS
    found = {}
    for w in re.findall(r"\b[A-Za-z]+\b", text):
        lw = w.lower()
        if lw in bad and not (region == "uk" and lw == "math" and False):
            found[lw] = found.get(lw, 0) + 1
    if region == "uk":
        found.pop("catalog", None)
    return found


def page_copy(p):
    f = B.page_file(p["url"])
    if not f.exists():
        return ""
    t = f.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"<main\b.*?</main>", t, re.S)
    t = m.group(0) if m else t
    t = re.sub(r"<script.*?</script>|<style.*?</style>", " ", t, flags=re.S)
    t = re.sub(r'<div class="shop-grid">.*?</section>', " ", t, flags=re.S)  # related products belong to other products
    t = re.sub(r'<section class="section" id="newsletterCta">.*', " ", t, flags=re.S)
    return html.unescape(re.sub(r"<[^>]+>", " ", t))


def margins(path, pages, paper):
    """Pages (of the first 8) where text sits closer than 14pt (about 5 mm) to an edge."""
    out = pdf_text(path, 1, min(8, pages or 8), bbox=True)
    close = set()
    page = 0
    w = h = None
    for line in out.splitlines():
        m = re.search(r'<page width="([\d.]+)" height="([\d.]+)"', line)
        if m:
            page += 1
            w, h = float(m.group(1)), float(m.group(2))
            continue
        m = re.search(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">', line)
        if m and w:
            x0, y0, x1, y1 = map(float, m.groups())
            if x0 < 14 or y0 < 14 or x1 > w - 14 or y1 > h - 14:
                close.add(page)
    return sorted(close)


def qa_product(p, manifest):
    region = p["_region"]
    key = "%s:%s" % (region, p["id"])
    m = manifest.get(key)
    flags, passed, notes = [], [], []
    copy = page_copy(p)
    is_app = p["resourceType"] == "Teacher app" or "productivity" in p["categories"]
    is_play = "plays" in p["categories"]
    is_bundle = bool(p.get("bundle"))
    teaching = bool(TEACHING_TYPES.search(p["title"] + " " + p["resourceType"])) and not (is_app or is_play or is_bundle)
    # copy-only checks
    hits = spelling_hits(copy, region)
    if hits:
        flags.append("spelling (product page): %s spellings on a %s page: %s" % ("UK" if region == "us" else "US", region.upper(), ", ".join("%s×%d" % kv for kv in sorted(hits.items()))))
    else:
        passed.append("spelling (product page)")
    if re.search(r"(teacher|expert)[- ](reviewed|checked|approved)|reviewed by (a|an|our|qualified|the teacher vault|us)", copy + json.dumps(p), re.I):
        flags.append("claims: copy says a person reviewed or checked the product")
    if re.search(r"hand[- ]painted|hand[- ]drawn|hand[- ]illustrated", copy + json.dumps(p), re.I):
        flags.append("artwork: copy claims hand-painted/hand-drawn artwork")
    elif p.get("previews") and all(x.get("alt") for x in p["previews"]):
        passed.append("artwork (alt text, no hand-made claims)")
    src = []
    if m:
        for s in m.get("source", []):
            sp = Path(s) if s.startswith("/") else BASE / s
            if sp.is_dir():
                src += sorted(sp.rglob("*.pdf"))
            elif sp.suffix.lower() == ".pdf" and sp.exists():
                src.append(sp)
    main_pdfs = [f for f in src if not re.search(r"low[-_ ]?ink", f.name, re.I) and "display-slides" not in f.name.lower() and "guide" not in f.name.lower()]
    if not m or not main_pdfs or not HAVE_PDFTOTEXT:
        if is_bundle:
            notes.append("bundle: checked through its individual products")
        elif is_app:
            notes.append("app: only page-copy checks apply (no printable PDF)")
        else:
            flags.append("files: product files not available on this machine, so file checks could not run")
        return finish(p, flags, passed, notes)
    text = "\n".join(pdf_text(f) for f in main_pdfs)
    low = text.lower()
    # answers
    if teaching:
        if re.search(r"answer key|answers|mark scheme|answer sheet|solutions", low):
            passed.append("answers (answer key / mark scheme present)")
        else:
            flags.append("answers: no answer key or mark scheme found in the PDF text")
    # curriculum
    if not is_app:
        pat = (r"national curriculum|programme of study|statutory|key stage|\bks[1-4]\b|\byear [1-9]\b|eyfs|early learning goal" if region == "uk"
               else r"\bccss\b|common core|\bngss\b|\b[k1-8]\.[a-z]{1,4}\.[a-z]?\.?\d|\b\d-(ps|ls|ess|ets)\d|teks|grade [k1-8]|\bela\b")
        refs = len(re.findall(pat, low))
        if refs:
            passed.append("curriculum (%d references)" % refs)
        else:
            flags.append("curriculum: no curriculum references found in the PDF text")
    # spelling in files
    hits = spelling_hits(text, region)
    if hits:
        flags.append("spelling (files): %s spellings in a %s resource: %s" % ("UK" if region == "us" else "US", region.upper(), ", ".join("%s×%d" % kv for kv in sorted(hits.items())[:12])))
    else:
        passed.append("spelling (files)")
    # differentiation
    if teaching:
        lv = {k for k in ("support", "core", "stretch", "challenge", "extension", "greater depth", "mild", "medium", "spicy", "hot") if re.search(r"\b%s\b" % k, low)}
        if len(lv) >= 2 or "differentiat" in low:
            passed.append("levels (%s)" % ", ".join(sorted(lv)) if lv else "levels (differentiation mentioned)")
        else:
            flags.append("levels: no differentiation levels found (e.g. Support / Core / Stretch)")
    # readability
    pupil = [f for f in main_pdfs if re.search(r"pupil|student|worksheet", f.name, re.I)]
    rtext = "\n".join(pdf_text(f) for f in pupil) if pupil else text
    fk, tg = fk_grade(rtext), target_grade(p)
    if fk is not None and fk > 18:
        notes.append("readability: not measurable (the text is mostly lists, tables or labels)")
    elif fk is not None and tg is not None:
        if fk > tg + 4 and fk > 6:
            flags.append("readability: Flesch-Kincaid grade %.1f (%s) is well above the target (about grade %d); check pupil-facing text" % (fk, "pupil book" if pupil else "whole PDF incl. teacher notes", tg))
        else:
            passed.append("readability (Flesch-Kincaid %.1f, target about grade %d)" % (fk, tg))
    # illustration / labels
    if "illustrated" in p["categories"]:
        if re.search(r"label", low) and re.search(r"answer|key", low):
            passed.append("labels (labelling sheets with keys)")
        else:
            flags.append("labels: illustrated set without labelling sheets or keys in the text")
    # print
    want = "A4" if region == "uk" else "Letter"
    infos = {f["name"]: f for f in m["files"]}
    papers = {infos.get(str(f.relative_to(f.parents[len(f.relative_to(BASE).parts) - 2])) if False else f.name, {}).get("paper") for f in main_pdfs}
    papers = {x for x in papers if x}
    if not papers:
        papers = {f.get("paper") for f in m["files"] if f.get("type") == "pdf" and f.get("paper") in ("A4", "Letter")}
    if papers and papers != {want}:
        flags.append("print: paper size %s, expected %s for the %s edition" % (", ".join(sorted(papers)), want, region.upper()))
    elif papers:
        passed.append("print (paper size %s)" % want)
    tight = []
    for f in main_pdfs[:3]:
        c = margins(f, None, want)
        if c:
            tight.append("%s p.%s" % (f.name, ",".join(map(str, c[:6]))))
    if tight:
        flags.append("print: text within 5 mm of the page edge on " + "; ".join(tight))
    else:
        passed.append("print (margins at least 5 mm on sampled pages)")
    if p.get("lowInk"):
        lows = [f for f in m["files"] if re.search(r"low[-_ ]?ink", f["name"], re.I) and f.get("pages")]
        mains = [f for f in m["files"] if f.get("type") == "pdf" and f.get("pages") and not re.search(r"low[-_ ]?ink", f["name"], re.I)]
        if not lows:
            flags.append("print: low-ink version claimed but not found")
        elif not set(f["pages"] for f in lows) <= set(f["pages"] for f in mains):
            flags.append("print: low-ink files don't have the same page counts as the colour files")
        else:
            passed.append("print (low-ink files match the colour files)")
    return finish(p, flags, passed, notes)


def finish(p, flags, passed, notes):
    return {"region": p["_region"], "id": p["id"], "title": p["title"],
            "result": "needs human review" if flags else "automated checks passed",
            "flags": flags, "passed": passed, "notes": notes}


def main():
    only = sys.argv[sys.argv.index("--id") + 1] if "--id" in sys.argv else None
    only_r = sys.argv[sys.argv.index("--region") + 1] if "--region" in sys.argv else None
    mf = ROOT / "data/product-files.json"
    manifest = json.loads(mf.read_text(encoding="utf-8")).get("products", {}) if mf.exists() else {}
    results = []
    for region in ("uk", "us"):
        if only_r and region != only_r:
            continue
        for p in B.load(region):
            if p.get("status") != "live" or (only and p["id"] != only):
                continue
            results.append(qa_product(p, manifest))
    npass = sum(r["result"] == "automated checks passed" for r in results)
    if not only:
        (ROOT / "qa").mkdir(exist_ok=True)
        (ROOT / "qa/qa-report.json").write_text(json.dumps({"generated": datetime.date.today().isoformat(), "results": results}, indent=1, ensure_ascii=False) + "\n", encoding="utf-8")
        lines = ["# Educational QA report", "",
                 "Made by tools/qa.py on %s. Automated checks only: **%d of %d products: automated checks passed; %d need human review.** "
                 "The manual checklist in QA.md (subject accuracy, answers matching questions, age-appropriateness) is not covered by this report, "
                 "and nothing here means a person has reviewed the product." % (datetime.date.today().isoformat(), npass, len(results), len(results) - npass), ""]
        for r in sorted(results, key=lambda r: (r["result"] == "automated checks passed", r["region"], r["id"])):
            lines.append("## %s · %s: %s" % (r["region"].upper(), r["title"], r["result"]))
            for f in r["flags"]:
                lines.append("- ⚠ " + f)
            if r["passed"]:
                lines.append("- passed: " + "; ".join(r["passed"]))
            for n in r["notes"]:
                lines.append("- note: " + n)
            lines.append("")
        (ROOT / "qa/qa-report.md").write_text("\n".join(lines), encoding="utf-8")
    for r in results:
        print("%s:%s  %s%s" % (r["region"].upper(), r["id"], r["result"], ("  [" + " | ".join(f.split(":")[0] for f in r["flags"]) + "]") if r["flags"] else ""))
    print("QA: %d of %d products: automated checks passed; %d need human review" % (npass, len(results), len(results) - npass))
    sys.exit(1 if ("--strict" in sys.argv and npass < len(results)) else 0)


if __name__ == "__main__":
    main()
