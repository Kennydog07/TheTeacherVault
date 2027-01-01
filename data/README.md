# data/

| File | Written by | Purpose |
| --- | --- | --- |
| products-uk.json | people / routines | UK product catalogue (source of truth) |
| products-us.json | people / routines | US product catalogue (source of truth) |
| categories.json | people / routines | Shop categories |
| shop-uk.json, shop-us.json | tools/build_catalogue.py | Compact index the shop loads for search and filters. Do not edit |
| news-uk.json, news-us.json | Breaking News routine | Stories on /news and /us/news (see news/README.md) |

See PUBLISHING.md for the step-by-step.

## Product entry (comments for explanation only; JSON has no comments)

    {
      "id": "grades-3-5-life-science-diagrams",       unique in its file; also the URL slug
      "storeKey": "grades-3-5-life-science-diagrams", US only: key in us/store.js
      "status": "live",              live | coming-soon (listed, no Buy link) | hidden (not listed)
      "title": "Grades 3–5 Life Science Illustrated Diagrams",
      "summary": "One or two sentences, used on cards, meta descriptions and JSON-LD.",
      "url": "/us/grades-3-5-life-science-diagrams",  stable page path, no .html
      "page": "template",            template = page generated from this entry; existing = hand-built page kept as it is
      "buyUrl": "https://teachervault.gumroad.com/l/grades-3-5-life-science-diagrams",
      "price": "21.00",              exactly the Gumroad price
      "currency": "USD",             GBP in products-uk.json, USD in products-us.json
      "categories": ["illustrated", "science"],       ids from categories.json; first = main category
      "subject": "Science",          Subject filter
      "resourceType": "Illustrated diagrams",         Resource type filter
      "format": "US Letter PDF (color + low-ink)",
      "pages": 39,                   or null
      "keyStages": ["KS2"],          UK only: EYFS, KS1, KS2, KS3, KS4, Teachers
      "years": ["Year 3", "Year 4"], UK only: Reception, Year 1 ... Year 11 ([] for teacher tools)
      "gradeBands": ["3-5"],         US only: K, 1-2, 3-5, 6-8, 9-12, Teachers
      "grades": ["3", "4", "5"],     US only: K, 1 ... 12 ([] for teacher tools)
      "ageMin": 8, "ageMax": 11,     or null for teacher tools
      "image": "/images/us-products/grades-3-5-life-science-diagrams.webp",   cover
      "previews": [{"src": "/images/products/ID/p04.webp", "thumb": "/images/products/ID/p04-thumb.webp", "alt": "What the page shows"}],
      "sample": "/downloads/samples/ID-free-sample.pdf",   or null
      "sampleNote": "2 pages: ...",
      "lowInk": true,                only if a low-ink version really exists
      "value": true,                 list in Best-value teaching packs
      "featured": false,             use in the homepage hero artwork
      "bundle": ["id-a", "id-b"],    bundles only
      "added": "2026-12-30",         YYYY-MM-DD; newest first
      "details": {                   used by "page": "template"; every key optional
        "intro": "...", "includes": ["..."], "objectives": ["..."], "curriculum": ["..."],
        "differentiation": ["..."], "uses": ["..."], "artwork": "...", "faq": [["Question?", "Answer."]]
      }
    }
