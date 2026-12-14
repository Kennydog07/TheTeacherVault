# Affiliate setup (prepared, not live)

Nothing shows until a tracking ID is entered in affiliate.js.

1. Join Amazon Associates UK (affiliate-program.amazon.co.uk) and US (affiliate-program.amazon.com) - separate accounts.
2. Put the UK ID (ends -21) and US ID (ends -20) in AMAZON_TAG in affiliate.js.
3. Amazon needs 3 qualifying sales within 180 days of joining or it closes the account - link to it from real content.
4. Optional Sovrn: Sovrn Commerce > Settings > "<>" icon next to the campaign gives the API key -> SOVRN_KEY.
   In Sovrn > Affiliate Networks > Amazon Associates, add your tag for each country so Sovrn pays correctly.
   Sovrn's script sets cookies - update privacy.html (it currently says no advertising/tracking cookies) and add consent first.
5. Pages with a block: see grep -rl data-tv-affiliate .
