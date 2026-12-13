# Ask the mandir: the website helpdesk

The "Ask the mandir" button on every page answers visitors' questions.

- **Topic buttons** (Timings, Address, Book a hall…) always use built-in scripted answers. They're free and instant.
- **Typed questions** go to an AI (Claude Haiku) that answers only from the mandir's information, in the visitor's language. If the AI isn't set up, or this month's limit is used up, typed questions get the scripted answers instead, so the helpdesk never stops working.

The AI is given the same events, classes, timings and services the website shows (`src/lib/helpdesk-knowledge.ts`). Updating the website's content updates what the helpdesk knows. Questions are not stored; only a count is kept, to enforce the limit.

## Monthly limit

**1,000 typed questions a month** (agreed starting point). Each visitor can also ask at most 20 an hour. Change the monthly number any time with the `HELPDESK_MONTHLY_LIMIT` setting below; no code change needed.

Expected cost at 1,000 questions: under US$1 a month.

## Turning the AI on

1. **Create the AI account (mandir's card).** Sign up at console.anthropic.com with a mandir email, add a payment method and a small amount of credit, and set a monthly spend limit there as a second safety net (for example $5).
2. **Create an API key** in the Console and copy it.
3. **Create the question counter.** In the Vercel dashboard, open the project → Storage → create an **Upstash Redis** database on the free plan and connect it to this project. Vercel adds its connection settings automatically.
4. **Add the settings** in Vercel → Project → Settings → Environment Variables:

   | Name | Value |
   |---|---|
   | `ANTHROPIC_API_KEY` | the key from step 2 |
   | `HELPDESK_MONTHLY_LIMIT` | `1000` |

   (If you used Upstash directly instead of through Vercel, also add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.)
5. **Redeploy** the latest deployment. Ask the helpdesk a typed question: when the small note under the box says "AI answers from the mandir's information…", it's on.

## Checking the translations

The scripted answers in Hindi, Gujarati and Punjabi (`src/lib/helpdesk.ts`) should be read by a native speaker before the helpdesk is promoted.
