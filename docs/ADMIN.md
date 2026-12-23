# Admin dashboard

The dashboard lives at **/admin**. Staff sign in with Google, so the mandir never handles passwords.

- **Events and notices**: the flyers in the events strip (home, Events and Visit pages).
- **Classes**: the classes strip on the home page and the Learn page.
- **Popup**: one featured event that pops up for visitors, with start and end dates.
- **People and access**: approve requests and change roles (super admins only).
- **Activity**: who changed what.

Saved changes show on the site straight away.

## Roles

| Role | Can |
| --- | --- |
| Editor | Add and edit flyers, events and classes, hide and reorder them. Can't delete or touch the popup. |
| Admin | Everything an editor can, plus delete items, run the popup and change the timers. |
| Super admin | Everything, plus approve people and change anyone's access. There is always at least one. |

In Google's Testing mode, a new person's Google email must first be added under Audience → Test users in the Google Cloud project "Triveni Mandir Website". Then they sign in, see their account ID and send a request. A super admin approves them under **People and access** and picks a role, or pastes their ID into "Give, change or remove access by ID". Removing access signs them out everywhere.

## One-time setup (about 15 minutes)

Until this is done, the public site keeps working with the built-in content and /admin explains what's missing.

### 1. Database (free)

1. In Vercel, open the project, then **Storage → Create database → Neon (Postgres)**. The free plan is enough.
2. Connect it to the project for **Production and Preview**. Vercel adds `DATABASE_URL` for you.

Any Postgres works (Supabase, for example): just set `DATABASE_URL` to its connection string. The tables create themselves on first use, and the current flyers, classes and popup are copied in so the dashboard doesn't start empty. Uploaded flyers are stored in the same database.

### 2. Google sign-in

1. Go to <https://console.cloud.google.com>, signed in with the mandir's Google account, and create a project named "Triveni Mandir website".
2. **APIs & Services → OAuth consent screen**: choose External, app name "Brampton Triveni Mandir", support email info@trivenimandir.ca. Only the basic scopes (email, profile) are needed. The app stays in **Testing** mode: Google only publishes apps that have a privacy policy page and a verified domain, which can wait until the site moves to bramptontrivenimandir.com.
   - In Testing mode, only emails listed under **Audience → Test users** can sign in (up to 100). Add each staff member's Google email there first, then approve them in the dashboard.
3. **Credentials → Create credentials → OAuth client ID → Web application**. Under **Authorized redirect URIs**, add one for each address the site uses:
   - `https://brampton-triveni-mandir.vercel.app/api/auth/callback/google`
   - `https://bramptontrivenimandir.com/api/auth/callback/google` (once the domain is moved)
   - `http://localhost:3000/api/auth/callback/google` (for local work)
4. Copy the client ID and secret.

### 3. Settings in Vercel

Project → **Settings → Environment Variables**:

| Name | Value |
| --- | --- |
| `GOOGLE_CLIENT_ID` | from step 2 |
| `GOOGLE_CLIENT_SECRET` | from step 2 |
| `BETTER_AUTH_SECRET` | any random 32+ characters, e.g. the output of `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | the address people use, e.g. `https://brampton-triveni-mandir.vercel.app` (change it to `https://bramptontrivenimandir.com` when the domain moves) |
| `SUPER_ADMIN_EMAILS` | your Google email, e.g. `jash221434@gmail.com`. Comma-separate more than one. |

Then **Deployments → Redeploy**. Open /admin, sign in, and you're the super admin.

## Day to day

- **New flyer**: Events and notices → Add an event → drop the flyer image in → title, when, details → Add to the site. Phone photos and big images are shrunk automatically.
- **Next-event timer**: write the date and time in the event's When line (for example "Saturday, January 9 · 6 to 8 pm") and the Starts and Ends boxes fill themselves. Check them, or set them by hand. The event then shows in the "Next" timer beside the aarti timer, on the home page and the Visit page. A special event at the same time as a weekly program takes its place.
- **Timers page** (admins): change the daily aarti times, the weekly programs (day, start, end, or switch one off during a break) and programs on set dates like the monthly Sundarkand Path. Press **Save timers** and the clocks update straight away.
- **Timers page, From events and flyers**: lists every dated event feeding the timer, and flags events that have no date yet.
- **Site images** (admins): every photo on the site, grouped by page. Replace one by clicking Replace or dropping a file on it; it changes everywhere that photo shows. "Put back the original" undoes it. Cut-out layers (logo, the opening scene's mandir and foreground) need a PNG or WebP with a see-through background.
- **AI knowledge** (admins): the facts the AI helpdesk answers from. Entries marked Automatic are written from events, classes, timers and the site's pages, and update on every change. Edit one and it stops auto-updating until you press "Back to automatic". Switch entries off, or add your own questions and answers. "See what the AI reads" shows the exact text. Until the AI key (ANTHROPIC_API_KEY) is set, the helpdesk uses its built-in answers.
- **Auto take-down**: set "Take it down after" to the event date and it disappears the day after.
- **Draft**: untick "Show on the website" to prepare something before it goes live.
- **Order**: the arrows move items up and down the strip.
- **Popup**: Popup → pick **Event** (flyer, date and a Register button that opens the Google Form) or **Announcement** (a message with just a Got it button, like a spoof call warning). Set the last day to the event day. Only one popup runs at a time. Visitors see it once per visit; after they close it, it stays away until their next visit.
- **No prices**: keep fees and rates off the site. Use the "Call the office" or "Email the office" button instead.

## Moving to the custom domain

1. Add the new redirect URI in Google (step 2.3).
2. Change `BETTER_AUTH_URL` in Vercel and redeploy.
