# Affiliate setup

- consent.js: cookie notice (Accept / Reject, choice in localStorage "tv_sovrn_consent"). Loads Sovrn Commerce (key 000ec9d71680f2e02a74703e2e02ef3d) only after Accept. Loaded on every page by region.js. Footer "Cookie settings" reopens the notice.
- affiliate.js: "Recommended picks" blocks on 17 pages (9 UK, 8 US). Plain amazon.co.uk / amazon.com search links, no Amazon tag. Sovrn rewrites them into affiliate links for visitors who accepted.
- Pages with a block: grep -rl data-tv-affiliate .
