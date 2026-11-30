/* UK / USA editions — see /region.js for the full picture.

   1. Returning visitors who chose the US edition (tv_region=us) are sent
      from the homepage to /us/ before any HTML loads.
   2. Every HTML page gets a tv_country cookie with the visitor's country,
      so the browser can highlight the right edition in the chooser and offer
      the US edition to US visitors who land on a UK page from search.

   Search engine crawlers carry no cookies, so they always see / as the UK
   homepage and /us/ as the US homepage. */

export default async (request, context) => {
  const url = new URL(request.url);

  if (url.pathname === "/" && context.cookies.get("tv_region") === "us") {
    return Response.redirect(new URL("/us/" + url.search, url), 302);
  }

  const response = await context.next();

  const type = response.headers.get("content-type") || "";
  const country = context.geo && context.geo.country && context.geo.country.code;
  if (type.includes("text/html") && country && context.cookies.get("tv_country") !== country) {
    response.headers.append(
      "Set-Cookie",
      `tv_country=${country}; Path=/; Max-Age=86400; SameSite=Lax; Secure`
    );
  }
  return response;
};

export const config = {
  path: "/*",
  excludedPath: [
    "/images/*", "/downloads/*", "/api/*",
    "/*.js", "/*.css", "/*.webp", "/*.png", "/*.jpg", "/*.jpeg", "/*.svg",
    "/*.pdf", "/*.ico", "/*.xml", "/*.txt", "/*.json"
  ]
};
