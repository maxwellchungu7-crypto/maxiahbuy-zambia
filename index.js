const SUPABASE_URL = "https://jpefwfnjpgrafnawwdqh.supabase.co";
// Public/publishable Supabase key. Never replace this with a service-role key.
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_ITr75ucKEzuNhL139bBKLw_6HAKlk5L";

function xmlEscape(value) {
  return String(value ?? "").replace(/[<>&'\"]/g, (char) => ({
    "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;"
  })[char]);
}

function xmlResponse(body, status = 200) {
  return new Response(body, {
    status,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": status === 200 ? "public, max-age=900" : "no-store"
    }
  });
}

async function productSitemap(origin) {
  try {
    const endpoint = `${SUPABASE_URL}/rest/v1/products?select=id,updated_at&is_active=eq.true&order=updated_at.desc`;
    const response = await fetch(endpoint, {
      headers: {
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
        Accept: "application/json"
      }
    });
    if (!response.ok) throw new Error(`Supabase returned ${response.status}`);
    const products = await response.json();
    const urls = (Array.isArray(products) ? products : []).map((product) => {
      const loc = `${origin}/?product=${encodeURIComponent(String(product.id))}`;
      const lastmod = product.updated_at
        ? `<lastmod>${xmlEscape(new Date(product.updated_at).toISOString())}</lastmod>`
        : "";
      return `<url><loc>${xmlEscape(loc)}</loc>${lastmod}</url>`;
    }).join("");
    return xmlResponse(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
  } catch (error) {
    console.error("Product sitemap generation failed:", error);
    const fallback = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${xmlEscape(origin)}/</loc></url></urlset>`;
    return xmlResponse(fallback, 503);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = url.origin;

    if (url.pathname === "/robots.txt") {
      return new Response(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, {
        headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
      });
    }

    if (url.pathname === "/sitemap.xml") {
      const xml = `<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>${origin}/sitemap-home.xml</loc></sitemap><sitemap><loc>${origin}/sitemap-products.xml</loc></sitemap></sitemapindex>`;
      return xmlResponse(xml);
    }

    if (url.pathname === "/sitemap-home.xml") {
      const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>`;
      return xmlResponse(xml);
    }

    if (url.pathname === "/sitemap-products.xml") {
      return productSitemap(origin);
    }

    const assetResponse = await env.ASSETS.fetch(request);
    if (!assetResponse.ok || !((assetResponse.headers.get("content-type") || "").includes("text/html"))) {
      return assetResponse;
    }

    // Keep canonical and social metadata aligned with the actual Cloudflare hostname.
    const html = await assetResponse.text();
    const updatedHtml = html.replaceAll("https://maxiahbuy-zambia.netlify.app", origin);
    const headers = new Headers(assetResponse.headers);
    headers.delete("content-length");
    return new Response(updatedHtml, { status: assetResponse.status, statusText: assetResponse.statusText, headers });
  }
};
