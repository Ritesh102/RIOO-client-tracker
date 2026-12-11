import { needsReminder, today } from "./posts";
import { readStore, writeStore } from "./store";
import { Reminder } from "./types";

async function sendSlack(text: string) {
  const url = process.env.SLACK_WEBHOOK_URL;
  if (!url) return { ok: false, via: "none" };
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  return { ok: res.ok, via: "slack" };
}

async function sendEmail(text: string) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.REMINDER_TO;
  if (!key || !to) return { ok: false, via: "none" };
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "Rioo <onboarding@resend.dev>",
      to: [to],
      subject: "Due reminder",
      text,
    }),
  });
  return { ok: res.ok, via: "email" };
}

export async function sendReminders() {
  const store = await readStore();
  const day = today();
  const due = store.posts.filter((p) => needsReminder(p, day));
  const sent: Reminder[] = [];

  for (const post of due) {
    const text = `${store.client} · ${post.title} is due ${post.due} and still in ${post.status}. Owner: ${post.owner}.`;
    let result = await sendSlack(text);
    if (result.via === "none") result = await sendEmail(text);

    const row: Reminder = {
      id: `r${Date.now()}-${post.id}`,
      postId: post.id,
      title: post.title,
      owner: post.owner,
      due: post.due,
      status: post.status,
      at: new Date().toISOString(),
      sent: result.ok,
      via: result.via,
    };

    post.lastReminded = row.at;
    store.reminders.unshift(row);
    sent.push(row);
  }

  if (due.length) await writeStore(store);
  return sent;
}
