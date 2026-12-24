# Moving the site to Google Cloud Run

The site runs as one small container in Google's Toronto region, with Cloudflare (free) in front for the domain and caching.
Vercel keeps running the whole time, so nothing goes down while this is set up.

## What it costs

Cloud Run's free tier each month: 2 million requests, 240,000 vCPU-seconds and 450,000 GiB-seconds.
The mandir's traffic, festival days included, fits inside that. The container sleeps when nobody is visiting, which costs nothing.
Google still needs a card on file; a budget alert at $5 emails the office before anything is charged.

## What's already done

- `Dockerfile` builds the site as one container (Vercel builds are unchanged).
- `.github/workflows/cloud-run.yml` builds and deploys on every push to `main`, but stays off until step 4 below.
- Vercel Analytics only loads on Vercel; Cloudflare Web Analytics does the counting on Google Cloud.
- Uploaded flyers and photos already live in the Neon database, so nothing has to move.

## Steps (once the mandir card is on the Google Cloud account)

1. **Billing and budget.** Google Cloud → Billing: add the card, link it to the `triveni-mandir` project, then Budgets & alerts → $5 monthly budget, email alerts at 50%, 90%, 100%.
2. **Turn on the services.** Enable Cloud Run, Artifact Registry, Secret Manager and IAM Credentials APIs, then create a Docker repository named `triveni` in `northamerica-northeast2`.
3. **Secrets.** In Secret Manager, create one secret per name below and paste the value from Vercel's environment variables (the mandir pastes them; they never go in chat or the repo):
   `DATABASE_URL`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SUPER_ADMIN_EMAILS`, `KIT_FORM_ID`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `ANTHROPIC_API_KEY`.
4. **Let GitHub deploy.** Create a deploy service account (roles: Cloud Run Admin, Artifact Registry Writer, Service Account User, Secret Manager Secret Accessor), and a Workload Identity pool + GitHub provider limited to `JashSojitra/brampton-triveni-mandir`. Then in GitHub → Settings → Secrets and variables → Actions → **Variables**, add:
   `GCP_PROJECT_ID`, `GCP_WIF_PROVIDER`, `GCP_DEPLOY_SA`, `SITE_URL` (`https://bramptontrivenimandir.com`), `CF_BEACON_TOKEN`.
   No keys are stored in GitHub: it signs in to Google with a short-lived token each run.
5. **First deploy.** GitHub → Actions → Deploy to Cloud Run → Run workflow. Open the `run.app` address it prints and check the pages, the dashboard sign-in and the helpdesk.
6. **Domain.** Cloudflare: add `bramptontrivenimandir.com`, switch GoDaddy's nameservers to Cloudflare's, then point the domain at the Cloud Run service (Cloud Run → Manage custom domains). Add `https://bramptontrivenimandir.com/api/auth/callback/google` to the Google sign-in client.
7. **Keep Vercel as a standby** for a month, then pause it.

## Run it on your own computer

```
docker build -t triveni-site .
docker run -p 8080:8080 --env-file .env.local triveni-site
```
