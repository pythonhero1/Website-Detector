# Website Detector

An Astro site and Cloudflare Pages Function that classify website technologies from public HTML and response headers. Results include the evidence for each match. Hidden technologies can remain unknown, and CDN headers identify the visible network edge.

## Local preview

Run `npm ci` and `npm run dev:pages`. This builds Astro and starts the Pages runtime for the detector API.

## Cloudflare Pages

Connect the repository to a Pages project. Use `npm run build` for the build command and `dist` for the output directory. Keep the project root at the repository root so Pages also bundles `functions/api/detect.js`. The app requires no secret or API key.
