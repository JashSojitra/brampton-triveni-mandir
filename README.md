# Brampton Triveni Mandir website

Next.js (App Router) + Tailwind v4 + GSAP/ScrollTrigger + Motion + Lenis + React Three Fiber.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Pages

`/` short highlight reel · `/visit` · `/events` · `/services` · `/halls` (with the request form) · `/learn` · `/get-involved` · `/our-story` · `/gallery` · `/world` (3D). Old Wix URLs redirect to these (see `next.config.ts`).

## Environment variables (Vercel → Settings → Environment Variables)

| Name | What it does |
| --- | --- |
| `DATABASE_URL` | Postgres for the admin dashboard (sign-in, flyers, classes, popup, uploaded images). Vercel's Neon integration sets it (`POSTGRES_URL` also works). Without it the site shows the built-in content from `src/content/whatsOn.ts`. See docs/ADMIN.md. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google sign-in for /admin. |
| `BETTER_AUTH_SECRET` | Random 32+ character secret that signs admin sessions. |
| `BETTER_AUTH_URL` | The site's public address, e.g. `https://bramptontrivenimandir.com`. Defaults to the Vercel production address. |
| `SUPER_ADMIN_EMAILS` | Comma-separated Google emails that become super admins on first sign-in. Everyone else asks for access. |
| `KIT_FORM_ID` | Turns on newsletter signup (Kit form id). Until set, the form points people to WhatsApp. |
| `ANTHROPIC_API_KEY` | Turns on AI answers for typed questions in the "Ask the mandir" helpdesk. Needs the Upstash Redis counter too. See docs/HELPDESK.md. |
| `HELPDESK_MONTHLY_LIMIT` | Typed AI questions allowed per month (default 1000). After that the helpdesk uses its scripted answers. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Free Upstash Redis used only to count helpdesk questions (Vercel's integration adds `KV_REST_API_URL` / `KV_REST_API_TOKEN`, which also work). |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | Cloudflare Web Analytics, for long-term visitor stats. |
| `FB_PAGE_ID`, `FB_PAGE_TOKEN` | Gallery pulls photos from the Facebook Page. |

Moving the newsletter, stats and domain off Wix: see `docs/MOVING-OFF-WIX.md`.

## Where things live

| Path | What |
| --- | --- |
| `src/content/whatsOn.ts` | Starting content for the events, notices and classes strips and the popup. Copied into the database on first run; after that it's edited at /admin. |
| `src/app/admin/` | The admin dashboard: Google sign-in, access requests and roles, flyers, classes, popup, activity log. |
| `src/lib/schema.ts` | Creates the database tables on first use, so there's no migration command to run. |
| `src/content/site.ts` | All text, programs, events, halls, services. Shaped like the planned Sanity documents, so moving to Sanity means swapping these exports for GROQ queries. |
| `src/components/home/Opening.tsx` | The approach: aerial photo split into back / mandir / foreground layers, giant TRIVENI behind the shikharas, scroll flies through the Lakshmi window into the mandir. |
| `public/img/approach/` | The parallax layers cut from the aerial photo (`back.webp` has the mandir painted out, `mandir.webp` is the cut-out, `fore.webp` the lawn) plus mural textures for the 3D world. |
| `src/components/RiverThread.tsx` | The three river lines that run down the page and braid at every `data-sangam` heading. |
| `src/components/three/SangamWorld.tsx` | The `/world` 3D scene. Hotspot positions are in `three/hotspots.ts`. |
| `src/lib/facebook.ts` | Gallery feed from the mandir's Facebook Page. |

## Facebook gallery (no double uploading)

The gallery pulls the latest photos posted to the Facebook Page and refreshes every hour. Until it's configured it shows local photos.

1. A Page admin creates an app at developers.facebook.com (type: Business) and adds the Pages API.
2. Generate a **long-lived Page access token** with `pages_read_engagement` and `pages_show_list`.
3. In Vercel → Project → Settings → Environment Variables add:
   - `FB_PAGE_ID` – the Page's numeric id
   - `FB_PAGE_TOKEN` – the long-lived Page token
4. Redeploy. Images from Facebook are plain `<img>` tags, so no image domain config is needed.

## Still to fill in (from the office)

- Bhajan jamming schedule
- Hall capacities, prices and rules
- Class schedules, teachers and fees
- 2027 festival dates
