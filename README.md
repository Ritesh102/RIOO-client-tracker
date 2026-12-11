# Rioo tracker

Internal desk for one client on a retainer of 4 reels and 4 statics a month. Brand managers open the dashboard each morning to see what is late, what is on track, and who each post is waiting on.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

Optional in `.env.local`:

- `SLACK_WEBHOOK_URL` — due reminders post to Slack
- `RESEND_API_KEY` and `REMINDER_TO` — email reminders if Slack is unset
- `NEXT_PUBLIC_GA_ID` — GA4 measurement id from analytics.google.com (web stream)

Without those keys, reminders still write to the log and events still save in `data/store.json`.

## Next

Client comments on the review link. Monday delay email for the account lead. A second client without mixing months.
