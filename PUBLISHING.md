# Publishing products on The Teacher Vault

Every paid product lives in ONE catalogue entry. The shop, the product page, the homepage
"New releases" and "New illustrated teaching sets" sections, search, filters, related products,
Product JSON-LD, the us/store.js Buy buttons and sitemap.xml are all built from that entry by one script.

| File | What it is |
| --- | --- |
| data/products-uk.json | Every UK product (GBP) |
| data/products-us.json | Every US product (USD) |
| data/categories.json | Shop categories, with a UK and a US label |
| tools/publish.py | **The one command to run.** Runs every step below in order and stops on the first failure |
| tools/build_catalogue.py | Builds pages, shop, filters, homepage sections, landing pages, sitemap and JSON-LD. No packages, no network |
| tools/scan_files.py | Records each product's real files (pages, paper size, audio, low-ink) in data/product-files.json |
| tools/publication.py | Gives every product a permanent uid and keeps its publication record in data/publication.json |
| tools/feeds.py | RSS/JSON feeds and ready-to-post Pinterest files (data/pinterest/). Posts nothing |
| scripts/validate-catalogue.py | BLOCKING pre-publish validator (also run by Netlify on every deploy) |
| tools/qa.py + QA.md | Educational QA checklist and report (qa/qa-report.md) |
| data/publication.json | Central publication record: uid, date added, site, Gumroad, TES and Pinterest status |
| data/product-files.json | Manifest of the real product files (made by tools/scan_files.py) |
| data/README.md | Every field in a catalogue entry, explained |

Never edit these by hand, because the build script overwrites them: shop.html, us/shop.html,
data/shop-uk.json, data/shop-us.json, the pages of products with "page": "template", the
window.TV_US_STORE object in us/store.js, and anything between
catalogue:NAME:start and catalogue:NAME:end HTML comment markers.

## Add a new product (the Mon/Wed/Fri routine)

1. Make the product and put it on Gumroad (teachervault.gumroad.com). Note the Gumroad link
   (https://teachervault.gumroad.com/l/slug) and the exact price on the listing.
2. Add the artwork (WebP, roughly 50 to 150 KB each):
   - cover: images/products/ID/cover.webp (portrait, about 3:4, about 800 px wide)
   - 3 to 8 genuine interior pages rendered from the real PDF, e.g. images/products/ID/p04.webp
     (about 900 px wide) plus a thumbnail images/products/ID/p04-thumb.webp (about 360 px wide).
     Render with "pdftoppm -r 110 -png" and save as WebP (quality 80).
   - optional free sample: downloads/samples/ID-free-sample.pdf (1 or 2 real pages cut from the
     product PDF, for example with pypdf).
   Older products keep their existing image paths (images/printables/..., images/us-products/...).
3. Add ONE entry to the end of data/products-uk.json or data/products-us.json. Copy a recent entry
   with "page": "template" (e.g. grades-3-5-life-science-diagrams) and change every field:
   - "id" is the URL slug. UK url "/ID", US url "/us/ID". Never change a URL once it is live
     (Pinterest pins and Google use it).
   - "page": "template", so the script writes the product page for you.
   - "price" exactly as on Gumroad; "currency" "GBP" for UK, "USD" for US.
   - "added": today's date (YYYY-MM-DD). Newest entries come first in the shop and on the homepage.
   - US entries also need "storeKey" (use the id).
   - Only claim what the product really has (low-ink version, page count, standards). For AI-made
     artwork say "watercolour-style illustrations created with AI image tools, then edited and
     labelled". Never write "hand-painted", and never say a person reviewed or checked it.
4. Put the customer files where tools/scan_files.py looks for them (default
   /workspace/marketplace-distribution/ID/files/ or /workspace/teachervault-daily/products/ID/customer-download/).
5. Publish everything with ONE command:

       python3 tools/publish.py

   It scans the real files, adds the permanent uid and publication record, builds the product page, shop,
   filters, New releases, related products, topic landing pages, sitemap, JSON-LD, RSS/JSON feeds and the
   Pinterest pin files, bakes the header/footer, runs the blocking validator and writes the QA report.
   If it prints PUBLISH STOPPED, fix the ERROR it shows and run it again.
   To show the new product on a topic landing page, add its id to the right group in data/landing-pages.json
   before running it.
6. Read qa/qa-report.md for the new product. "needs human review" items are for a person to check; the
   report never means anyone has reviewed it.
7. Commit, open a PR, merge. Netlify runs the validator again and only deploys if it passes.
8. Post the pin by hand from data/pinterest/pin-briefs-uk.md (or -us.md) and pins-uk.csv, then set
   platforms.pinterest.status to "posted" (with the date) in data/publication.json.

You no longer need to hand-write a product page, add a card to a key-stage/grade listing page,
add a What's New ticker entry (the ticker has been removed), edit us/store.js or edit sitemap.xml.
The script does all of that. (The old key-stage printables pages and us/pricing.html keep their
hand-made cards; adding a card there is optional.)

## Add a category

Add {"id": "...", "uk": "UK label", "us": "US label"} to data/categories.json and use the id in
products' "categories". It appears in the shop as soon as one product uses it. No layout change.

## Add a bundle

Add a normal product entry with "categories": [..., "bundles"], "resourceType": "Bundle" and
"bundle": ["id-1", "id-2", ...] listing the products inside. It appears under Bundles in the shop,
in the homepage "Best-value teaching packs" section, and as a related product on the pages of the
products it contains. A bundle not on sale yet can use "status": "coming-soon" and an empty "buyUrl".

## Change a price or take a product down

Change "price" to match Gumroad, or set "status": "hidden", then run steps 4 to 7. Hidden products
disappear from the shop and homepage, but their page stays online so old links keep working.

## Homepage sections (automatic)

- New releases: the 8 newest live products in that region
- New illustrated teaching sets: newest products in the "illustrated" category
- Best-value teaching packs: bundles, then products with "value": true (most pages first)
- School plays: products in the "plays" category
- Hero artwork: products with "featured": true, then the newest

## Scale

The shop loads a compact index (data/shop-uk.json / data/shop-us.json), filters in the browser,
shows 24 products at a time with "Show more", and lazy-loads images, so it copes with thousands of
products. Only the first 24 cards are baked into the HTML.

## Covers, previews and samples (Phase 2 standard)

- Cover: images/products/ID/cover.webp, 900 x 1200, branded (green band with the logo, the title, a fan of 2 or 3
  real interior pages on cream, and chips for the year group/grade and the real page count and format).
  Never show pages or features the product does not have. Keep the old cover file when you replace one.
- 5 to 8 genuine interior pages rendered from the real customer PDF (cover + pages spread through the pack),
  alt text naming the page number and what is on it.
- Free sample: 2 consecutive real pages from the customer PDF in downloads/samples/ID-free-sample.pdf
  (US products whose id also exists in the UK catalogue use ID-us-free-sample.pdf and images/products/ID-us/).
- Seasonal products: add "seasonalEnd" (dated editions) or "seasonWindow" (every year) so they drop off the homepage
  when the season is over.


## Bundles (added January 2027)

A bundle is a normal catalogue entry with `"categories": ["bundles", ...]`, `"resourceType": "Bundle"`, `"page": "template"` and a `"bundle"` list of the product ids it contains (same region only).

- The build works out "bought separately", the saving and the percentage from the **current catalogue prices** of the listed products, so the numbers always match the individual product pages. The build stops if a bundle lists an unknown id or would cost more than its products bought separately.
- Every product listed in a live bundle automatically gets a "Save with the bundle" box (template pages in the buy column; app pages in the buying-information block).
- Bundle covers live in `images/products/<id>/bundle.webp` (600×600) and `bundle-wide.webp` (1280×720).
- Don't add a bundle until its Gumroad product is live.

## Topic landing pages

`data/landing-pages.json` defines the "Resources by topic" pages (`/resources/...` for the UK, `/us/resources/...` for the US) and the seasonal collections pages. Each page lists:

- real catalogue product ids in groups;
- free PDF or app links;
- a "more" link.

The build (`tools/build_catalogue.py`) writes these pages, the two hub pages (`/resources`, `/us/resources`), their CollectionPage/ItemList/Breadcrumb JSON-LD and their sitemap entries. Product pages link back to any topic page that lists them.

## Analytics (what is actually used)

- **Netlify Analytics**: server-side page-view counts. There is no script or cookie.
- **Our own click counter**: `analytics.js` sends an anonymous `sendBeacon` to `/api/event` (`netlify/functions/event.mjs`) when someone selects a Gumroad buy link (`buy`), a sample PDF (`sample`) or another free PDF (`free`).
  - It stores only the event type, product id or file path, page path, region and time, in Netlify Blobs (store `tv-events`).
  - It stores no IP address, user agent, cookies or identifiers.
  - It is skipped when the browser sends Do Not Track or Global Privacy Control.
  - A buy click is not a sale.
- **Summary**: `GET /api/event-summary?days=30` with `Authorization: Bearer <TV_STATS_TOKEN>`. The token is a secret Netlify environment variable. The endpoint returns 404 without the token.
- Cloudflare Web Analytics is **not** used. If you ever add another analytics tool, update `privacy.html` first.


## Publication records and permanent IDs

data/publication.json has one record per product per region, keyed "uk:ID" or "us:ID":

- **uid**: the permanent unique ID, for example TV-UK-0038 or TV-US-0012. It is given once, when the product
  first appears, and never changes or gets reused. If a product is removed from the catalogue, the
  record keeps its uid and gets a "removed" date.
- **added** and **status**: copied from the catalogue.
- **platforms.site**: the product page URL and its status.
- **platforms.gumroad**: the buy link and whether it's live.
- **platforms.tes**: the TES resource ID, URL, status and date. These come from
  marketplace-distribution/status.json and tes-published.log. US products show "not-applicable", because
  TES listings are UK only.
- **platforms.pinterest**: one of
  - not-prepared
  - brief-ready (a brief and CSV row exist, nothing posted)
  - pin-image-prepared (a designed pin image exists in teachervault-daily/pinterest)
  - posted (set this by hand after posting)

Run python3 tools/publication.py, or tools/publish.py, to add records and refresh the statuses. When the
outside sources can't be found, the last known values are kept.

## Pre-publish validator (blocking)

python3 scripts/validate-catalogue.py --strict is run by tools/publish.py and by Netlify on every deploy
(netlify.toml). Any ERROR stops the deploy, and the live site stays as it was.

Errors:
- duplicate ids, URLs or titles;
- a UK product not in GBP or a US product not in USD;
- a product page that doesn't show the catalogue price;
- a UK template page without the ex-VAT note and the correct VAT-inclusive figure;
- a US page showing £ or VAT;
- missing cover, preview, thumbnail or sample files;
- template products with no previews;
- live products without a Gumroad link, or with a link that returns 404/410;
- broken internal links anywhere on the site;
- products without a publication record;
- claims that contradict the real files in data/product-files.json: "audio" without audio files, a page
  count that matches none of the PDFs, low-ink claimed but missing, or A4/Letter contradicting the PDFs.

Warnings only: a catalogue price that differs from the live Gumroad price, network problems, and
out-of-date generated files.

Add --offline to skip the Gumroad checks, for example on a machine without internet access. Setting
TV_VALIDATE_OFFLINE=1 does the same.

Products whose files aren't in data/product-files.json can only be checked for audio claims; the other
claims about them are "not checkable". To make them checkable, put their files in the scan folders and
re-run tools/scan_files.py.

## Feeds and Pinterest files

tools/feeds.py writes:
- /feed.xml, /feed.json, /us/feed.xml and /us/feed.json: the 40 newest live products;
- data/pinterest/pins-uk.csv and pins-us.csv: Pinterest bulk-upload format;
- data/pinterest/pin-briefs-uk.md and pin-briefs-us.md: title, description, alt text, link, image,
  suggested board and keywords;
- JPEG pin images in images/pins/.

The wording comes only from the catalogue entry. Nothing is posted automatically. The suggested board names
are placeholders, so change them to match the real boards before a bulk upload.
