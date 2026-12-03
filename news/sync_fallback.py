#!/usr/bin/env python3
"""Rewrite the baked-in Breaking News fallback in index.html and us/index.html
from data/news-uk.json and data/news-us.json.

The live section is filled in by /breaking-news.js from the JSON files, so a
daily refresh only needs to change the JSON. This script keeps the static copy
(what no-JS visitors, crawlers and a failed fetch see) in step with it. Run it
from the repo root after editing the JSON:  python3 news/sync_fallback.py
"""
import json, re, html, datetime, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGES = {"uk": ROOT / "index.html", "us": ROOT / "us" / "index.html"}
MONTHS = ["January","February","March","April","May","June","July","August",
          "September","October","November","December"]

def fmt(iso, edition):
    d = datetime.date.fromisoformat(iso)
    if edition == "uk":
        return f"{d.day} {MONTHS[d.month-1]} {d.year}"
    return f"{MONTHS[d.month-1]} {d.day}, {d.year}"

def esc(s):
    return html.escape(s, quote=True)

def story(s, edition):
    u, h = esc(s["url"]), esc(s["headline"])
    return (
        '<article class="bn-story">'
        f'<h3 class="bn-story__title"><a href="{u}" target="_blank" rel="noopener noreferrer">{h}</a></h3>'
        f'<p class="bn-story__summary">{esc(s["summary"])}</p>'
        f'<p class="bn-story__meta"><span class="bn-story__source">{esc(s["source"])}</span> &middot; '
        f'<time datetime="{esc(s["published"])}">{fmt(s["published"], edition)}</time></p>'
        f'<a class="bn-story__go" href="{u}" target="_blank" rel="noopener noreferrer" '
        f'aria-label="Read the story: {h} (opens in a new tab)">Read the story &rarr;</a>'
        '</article>'
    )

def block(data, edition):
    region = "UK teaching" if edition == "uk" else "US teaching"
    stories = "".join(story(s, edition) for s in data["stories"][:2])
    return (
        f'<section class="bn" id="breakingNews" data-edition="{edition}" data-src="/data/news-{edition}.json" aria-labelledby="bnTitle">'
        '<div class="bn__head">'
        '<h2 class="bn__label" id="bnTitle"><span class="bn__dot" aria-hidden="true"></span>Breaking news</h2>'
        f'<span class="bn__region">{region}</span>'
        f'<p class="bn__updated">Updated <time datetime="{esc(data["updated"])}">{fmt(data["updated"], edition)}</time></p>'
        '</div>'
        f'<div class="bn__list">{stories}</div>'
        '</section>'
    )

for edition, page in PAGES.items():
    data = json.loads((ROOT / "data" / f"news-{edition}.json").read_text(encoding="utf-8"))
    text = page.read_text(encoding="utf-8")
    pat = re.compile(r"(<!--bn:start-->).*?(<!--bn:end-->)", re.S)
    if not pat.search(text):
        raise SystemExit(f"{page}: <!--bn:start--> / <!--bn:end--> markers not found")
    text = pat.sub(lambda m: m.group(1) + block(data, edition) + m.group(2), text)
    page.write_text(text, encoding="utf-8")
    print("updated", page.relative_to(ROOT))
