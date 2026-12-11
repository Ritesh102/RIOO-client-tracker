# Rioo tracker (RIOO client tracker)

Internal desk for a digital marketing agency running **one client month** on a retainer of **4 reels + 4 statics**. Brand managers use it every morning instead of a spreadsheet and WhatsApp chase.

Seeded demo client: **Redbus Upload Calendar · 2026**. Client share link: `/c/redbus-2026`.

## Features

- **Dashboard** — Late / with client / on track, retainer counts, copy client link
- **Tracker** — Edit owner, due date, go-live date, status; add posts
- **Calendar** — Month view of due dates; each deliverable has its own colour
- **Reminders** — Real due-date automation (Slack or email) + TAT notes (Q4)
- **Client view** — Read-only link, no login (`/c/{token}`)
- **Analytics** — Local event log always; GA4 when configured

Statuses: Idea → Script → Shoot → Edit → Client review → Approved → Live.

## How to run

```bash
npm install
npm run dev
```

Open the URL Next prints (often http://localhost:3000, or **http://localhost:3001** if 3000 is busy).

No database. Data lives in `data/store.json`.

## Optional env (`.env.local`)

Create `.env.local` in the project root (gitignored). Restart `npm run dev` after any change.

```env
SLACK_WEBHOOK_URL=
RESEND_API_KEY=
REMINDER_TO=
NEXT_PUBLIC_GA_ID=
```

| Variable | Purpose |
|----------|---------|
| `SLACK_WEBHOOK_URL` | Due reminders → Slack Incoming Webhook |
| `RESEND_API_KEY` + `REMINDER_TO` | Due reminders → email (only if Slack is unset) |
| `NEXT_PUBLIC_GA_ID` | GA4 Measurement ID (`G-...`) |

Without these keys the app still runs: reminders write to the Reminders log; events save in `data/store.json`.

### Wire Slack

1. https://api.slack.com/apps → Create app → **Pick features**
2. **Incoming Webhooks** → On → Add webhook to a channel → copy URL
3. Put it in `.env.local` as `SLACK_WEBHOOK_URL`
4. Restart server → **Reminders** → **Send due reminders now**

### Wire GA4

1. analytics.google.com → property → Data stream (web URL can be `example.com`)
2. Copy Measurement ID → `NEXT_PUBLIC_GA_ID=G-...`
3. Restart server → open Dashboard
4. Check GA4 **Reports → Realtime** (not Admin → Data streams)

### Wire email (optional)

Resend API key + `REMINDER_TO`. Used only when Slack is not set.

## Tabs

| Tab | Path | Role |
|-----|------|------|
| Dashboard | `/` | Morning triage |
| Tracker | `/tracker` | Edit the month |
| Reminders | `/reminders` | Run due reminders; TAT automations + at-scale notes |
| Calendar | `/calendar` | Due dates by colour |
| Client | `/c/redbus-2026` | Read-only client link |

## Automation (built)

Posts due **tomorrow or earlier**, status still before Approved, not reminded in the last ~20 hours → log + Slack (or email). Status is never changed by automation.

On Reminders you also get the two unbuilt TAT ideas and three “at scale” lines (cron / Slack / n8n).

## Analytics events

- `dashboard_opened`
- `status_changed`
- `client_opened`

## Next

Client comments on the review link. Monday delay email. A second client without mixing months.
