// First-party, cookieless event counter for The Teacher Vault.
// Records two kinds of anonymous event sent by /analytics.js:
//   buy    - someone selected a "Buy on Gumroad" link (not a sale: Gumroad reports sales)
//   sample - someone selected a free sample PDF link (free = other free PDF downloads)
// Each event stores only: event type, product id or file path, page path, region and a UTC timestamp.
// No IP address, user agent, cookie, referrer or any other identifier is read or stored.
// Storage: Netlify Blobs (included with the site, no extra cost).
import { getStore } from "@netlify/blobs";

const TYPES = new Set(["buy", "sample", "free"]);
const clean = (v, max) => (typeof v === "string" ? v.slice(0, max).replace(/[^A-Za-z0-9/_.\-]/g, "") : "");

export default async (req) => {
  if (req.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "POST" } });
  let body;
  try {
    const text = await req.text();
    if (text.length > 1000) return new Response(null, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const e = clean(body.e, 10);
  if (!TYPES.has(e)) return new Response(null, { status: 400 });
  const rec = {
    e,
    p: clean(body.p, 160),
    pg: clean(body.pg, 160),
    r: body.r === "us" ? "us" : "uk",
    t: new Date().toISOString(),
  };
  const day = rec.t.slice(0, 10);
  const store = getStore("tv-events");
  await store.setJSON(day + "/" + e + "/" + crypto.randomUUID(), rec);
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
};

export const config = { path: "/api/event" };
