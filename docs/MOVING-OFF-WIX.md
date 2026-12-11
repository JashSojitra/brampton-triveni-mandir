# Moving off Wix: newsletter, stats, hosting and domain

Researched December 2026. Prices are USD as published by each vendor and can change, so confirm on the vendor's page before signing up.

The mandir uses exactly two Wix features beyond the website itself:

1. **Email marketing**: about 2,500 subscribers, 2 newsletters a month (about 5,000 sends a month).
2. **Site stats**: how many people visit and what they look at.

Everything below makes sure both keep working, nothing is lost, and the move can be undone at any point before Wix is cancelled.

---

## 1. Newsletter

### Recommendation: Kit (free Newsletter plan)

| | Kit Newsletter (free) | EmailOctopus Starter (free) | Sender Free | MailerLite / Mailchimp free |
| --- | --- | --- | --- | --- |
| Subscribers | up to 10,000 | up to 2,500 | up to 2,500 | 250 |
| Emails a month | unlimited | 10,000 | 15,000 | 2,500 / 500 |
| Room to grow from 2,500 | yes, 4x | none, already at the cap | none, already at the cap | no |
| Branding in emails | Kit branding | EmailOctopus branding | Sender branding | — |
| Catch | Kit "Recommendations" (other newsletters suggested after someone signs up) are on by default; turn them off in Creator Network settings. One automation only. | Reports kept 30 days. Paid tier for 2,500 subs is about $20/month. | Paid tiers start small. | Free plans were cut hard in 2026. |

**Why Kit:** the list is already 2,500 people. The two other generous free plans stop at exactly 2,500, so the first new signup would force a paid plan. Kit's free plan has four times the headroom with no send cap, and two newsletters a month needs no automation.

**Fallback if Kit's branding or recommendations are a problem:** EmailOctopus Pro (about $20/month for 2,500 subscribers, branding removed, reports kept forever). MailerLite gives registered nonprofits 30% off paid plans if the mandir prefers its editor.

### Steps

1. **Export from Wix first** (only the site owner can do this): Dashboard → Contacts → Import / Export → Export → *Regular CSV*. Wix exports up to 50,000 contacts at once. Also download a copy of the last few newsletters for reference.
2. Create the Kit account with the mandir's Google Workspace address (info@trivenimandir.ca), not a personal Gmail.
3. In Kit: Settings → Creator Network → turn off Recommendations.
4. Import the CSV. Import **only people marked as subscribed in Wix**, never the whole contact list. Kit asks you to confirm they opted in.
5. Verify the sending domain in Kit (trivenimandir.ca). Kit shows DNS records (SPF/DKIM); add them in **Google Cloud DNS** for trivenimandir.ca. This is separate from the website domain and unaffected by leaving Wix.
6. Rebuild the newsletter template once in Kit (logo, colours: gold #E6BC2E, river blue #3E94B8, ink #3B2A22).
7. Send the next newsletter from Kit to a small test group, then everyone.
8. Website signup: create a Kit form, copy its numeric form ID and set `KIT_FORM_ID` in Vercel → Settings → Environment Variables. The site's newsletter form posts to it straight away; until then it points people to the WhatsApp channel.
9. Only after a Kit newsletter has gone out successfully: cancel **Wix Email Marketing**. It is a separate subscription from the Wix site plan, and cancelling the site plan does not cancel it.

---

## 2. Visitor stats

### Recommendation: both of these, both free

| | Vercel Web Analytics | Cloudflare Web Analytics |
| --- | --- | --- |
| Cost | free on Hobby, 50,000 events a month | free, no traffic limits |
| History | 1 month on Hobby | kept long term |
| Cookies / banner needed | no | no (no cookies or localStorage) |
| Setup | already in the code; switch on in Vercel → project → Analytics | add one token |

- **Vercel Analytics** gives page views, top pages, referrers, countries and devices right next to the deployments. On the free plan, collection pauses if 50,000 events a month is exceeded and only one month is kept.
- **Cloudflare Web Analytics** is the long-term record. Sign up at cloudflare.com (free, no DNS change needed), add the site, copy the token, and set `NEXT_PUBLIC_CF_BEACON_TOKEN` in Vercel. The site loads Cloudflare's beacon automatically once the token exists.
- Before cancelling Wix, screenshot or export the last 12 months of Wix stats so the history isn't lost.

Google Analytics 4 also works and is free, but it uses cookies (so it needs a consent banner) and is heavier than either option above.

---

## 3. Hosting

The site is a Next.js app. Two sensible homes:

| | Vercel Pro | Cloudflare Workers (free) |
| --- | --- | --- |
| Cost | $20/month (1 seat) | free plan: 100,000 requests a day |
| Effort | zero, already set up | one-time port with the OpenNext adapter |
| Notes | Vercel's free Hobby plan is for personal, non-commercial projects, so an organisation site that takes donations and bookings should move to Pro before launch. | Most Next.js features are supported, including `"use cache"`. Free workers have a 3 MiB size limit. |

**Plan:** keep building and previewing on the free Vercel Hobby plan now. Before the domain switch, either upgrade to Vercel Pro (simplest) or port to Cloudflare Workers (free). Decide at launch.

---

## 4. Domain (bramptontrivenimandir.com)

- Registered Oct 2018, paid through 18 Oct 2027. DNS is currently on Wix.
- **No email runs on this domain**, so changing its DNS cannot break email. The mandir's mail is on Google Workspace under trivenimandir.ca.
- To go live, change two records in Wix DNS to the values the host shows (root A record and `www` CNAME). It's reversible in minutes.
- The domain is a **separate Wix subscription** from the site plan. Keep it renewing, or transfer it away later (Wix → unlock → EPP code; 60-day lock after transfer).

---

## 5. Launch-day checklist

- [ ] Wix contacts exported (subscribed only) and imported to Kit
- [ ] First Kit newsletter sent successfully
- [ ] `KIT_FORM_ID` set in Vercel, test signup arrives in Kit
- [ ] Cloudflare token set, Vercel Analytics switched on
- [ ] 12 months of Wix stats saved
- [ ] Hosting plan decided (Vercel Pro or Cloudflare)
- [ ] Old URLs redirect (see `next.config.ts`)
- [ ] DNS TTL lowered a day before, then A + CNAME switched
- [ ] Google Search Console sitemap resubmitted, Google Business Profile link checked
- [ ] Wix Premium kept 2–4 weeks as a fallback, then cancelled
- [ ] Wix Email Marketing cancelled (separate subscription)
- [ ] Domain renewal kept on (separate subscription)

## Sources

- Kit Newsletter plan: help.kit.com/en/articles/9053602
- EmailOctopus pricing: emailoctopus.com/pricing
- Sender pricing: sender.net/pricing
- MailerLite nonprofit discount: mailerlite.com/help/nonprofit-discount
- Wix contact export: support.wix.com/en/article/wix-contacts-exporting-your-contacts
- Wix email marketing refund/cancellation: support.wix.com/en/article/email-marketing-refund-policy-for-email-marketing-plans
- Vercel Web Analytics pricing: vercel.com/docs/analytics/limits-and-pricing
- Cloudflare Web Analytics: cloudflare.com/web-analytics
- OpenNext on Cloudflare: developers.cloudflare.com/workers/framework-guides/web-apps/opennext
