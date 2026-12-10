MAXIAHBUY ZAMBIA - CLOUDFLARE WORKERS DEPLOYMENT

This package is adapted from the existing Netlify deployment package.
It serves the existing shop HTML as a Cloudflare static asset and replaces
Netlify's product-sitemap function with a Cloudflare Worker route.

Files:
- public/index.html       Existing MAXIAHBUY website
- src/index.js            Cloudflare Worker (robots.txt and sitemap routes)
- wrangler.jsonc          Cloudflare deployment configuration

Cloudflare Workers Builds settings:
- Production branch: main
- Build command: leave empty
- Deploy command: npx wrangler deploy
- Preview command: leave empty unless Cloudflare requires one

IMPORTANT:
The GitHub repository must contain these files at its root with the exact
folder structure shown above. The previous Netlify files can remain, but the
Cloudflare files must be added. Do not deploy until the repository has been
updated and these files are visible in GitHub.

After the first deployment, test the homepage, checkout, product details,
/robots.txt, /sitemap.xml and /sitemap-products.xml before changing any
Google Search Console settings. Keep the existing Netlify site online until
all tests pass.
