# Traidupp

The Traidupp website (traidupp.com), moved out of Lovable so it can be edited directly.

Stack: Vite, React, TypeScript, Tailwind CSS, shadcn/ui, Supabase (database and edge functions), Stripe (embedded checkout).

## Run it locally

```bash
npm install
npm run dev
```

The site opens on http://localhost:8080.

## Build and test

```bash
npm run build     # output goes to dist/
npm test          # vitest
```

## Where things live

| Folder | What it holds |
| --- | --- |
| `src/pages` | One file per page (home, assessment, report, workshops, playbooks) |
| `src/components` | Page sections; `ui/` holds the shadcn components |
| `src/assets/*.asset.json` | Image pointers; each `url` points at a file in `public/images` |
| `public/images` | The site images (copied from Lovable) |
| `supabase/functions` | Edge functions (checkout, Stripe webhook, emails) |
| `supabase/migrations` | Database schema history |

To change an image, replace the file in `public/images` with one of the same name.

## Environment

`.env` holds only public (publishable) keys: the Supabase URL and anon key, and the Stripe publishable keys. Secret keys live in Supabase, never in this repo.

## Deploying

Any static host works (Vercel, Netlify, Cloudflare Pages). Settings:

- Build command: `npm run build`
- Output folder: `dist`
- Add a single page app rewrite so every route serves `index.html` (otherwise links like `/workshop` return 404 on refresh).

## Still tied to Lovable

- The Supabase project (`rzkeakuieckulbaabjbd`) runs on Lovable Cloud.
- The edge functions call Stripe, Gmail, Google Sheets and email through Lovable's connector gateway using `LOVABLE_API_KEY`. They keep working while that project and key stay active.
- The profile photo `src/assets/sanjida-alam.jpeg` is a placeholder. Replace it with the real photo (same file name).
