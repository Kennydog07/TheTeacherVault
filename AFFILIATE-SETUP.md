# Affiliate setup

- consent.js: cookie notice (Accept / Reject, choice in localStorage "tv_sovrn_consent"). Loads Sovrn Commerce (key 000ec9d71680f2e02a74703e2e02ef3d) only after Accept. Loaded on every page by region.js. Footer "Cookie settings" reopens the notice.
- affiliate.js: "Teacher shop picks" blocks on 19 pages (10 UK, 9 US, including both homepages). Plain retailer product links. Sovrn rewrites them into affiliate links for visitors who accepted.
- Pages with a block: grep -rl data-tv-affiliate .
