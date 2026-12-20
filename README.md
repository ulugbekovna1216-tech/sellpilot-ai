# SellPilot AI — Gemini-connected MVP scaffold

## What is now AI-powered
- Listing generator calls Gemini 2.5 Flash and can analyze an uploaded JPG/PNG/WEBP product photo.
- Content studio calls Gemini to draft marketing copy.
- SEO tool calls Gemini to suggest titles, meta descriptions and keywords.
- Profit calculator remains deterministic local math.
- The Gemini key is read only by the server-side Cloudflare Pages Function; never paste it into `index.html`.

## Required setup (free-tier testing)
1. Create an API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Deploy this project as a Cloudflare Pages project with Functions enabled (Git integration is recommended; upload-only static Direct Upload does not run Pages Functions).
3. In Cloudflare Pages → your project → Settings → Variables and Secrets, add `GEMINI_API_KEY` as an encrypted secret for Production (and Preview if needed).
4. Redeploy. Open the site, go to Listing generator, upload a product photo and generate.

## Local development
- Install Node.js and Wrangler: `npm install -g wrangler`
- From this folder run `wrangler pages dev .`
- Set a local secret in `.dev.vars` (do not commit this file): `GEMINI_API_KEY=your_key_here`

## Important
- Free-tier availability and rate limits depend on model, region and Google's current terms; check the official [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [getting started](https://ai.google.dev/gemini-api/docs/get-started).
- Never expose your API key in browser JavaScript, GitHub, screenshots, or public files. If a key is accidentally exposed, revoke it and create a new one.
- This is still an MVP scaffold: it has no user login, shared database, per-user quotas, subscription billing, or production abuse protection. Add those before public paid launch.
- AI can misidentify products and invent facts. Verify all generated details before publishing.
