// Private summary of the anonymous events recorded by event.mjs.
// Only works when the TV_STATS_TOKEN environment variable is set in Netlify and the request sends
//   Authorization: Bearer <that token>
// Otherwise it returns 404. Example:
//   curl -H "Authorization: Bearer $TV_STATS_TOKEN" "https://theteachervault.com/api/event-summary?days=30"
import { getStore } from "@netlify/blobs";

export default async (req) => {
  const token = process.env.TV_STATS_TOKEN;
  const auth = req.headers.get("authorization") || "";
  if (!token || auth !== "Bearer " + token) return new Response("Not found", { status: 404 });
  const url = new URL(req.url);
  const days = Math.min(Math.max(parseInt(url.searchParams.get("days") || "30", 10) || 30, 1), 366);
  const store = getStore("tv-events");
  const totals = {};
  const byDay = {};
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    const { blobs } = await store.list({ prefix: day + "/" });
    for (const b of blobs) {
      const rec = await store.get(b.key, { type: "json" });
      if (!rec) continue;
      const k = rec.r + " " + rec.e + " " + rec.p;
      totals[k] = (totals[k] || 0) + 1;
      byDay[day] = (byDay[day] || 0) + 1;
    }
  }
  const rows = Object.entries(totals).sort((a, b) => b[1] - a[1]).map(([k, n]) => {
    const [region, event, product] = k.split(" ");
    return { region, event, product, count: n };
  });
  return Response.json({ days, note: "buy = clicks on Gumroad buy links, not sales. sample/free = PDF download link clicks.", byDay, rows },
    { headers: { "Cache-Control": "no-store" } });
};

export const config = { path: "/api/event-summary" };
