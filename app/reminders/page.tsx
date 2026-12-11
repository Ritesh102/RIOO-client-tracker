"use client";

import { useEffect, useState } from "react";
import { fmtDate } from "@/lib/posts";
import { Reminder, Store } from "@/lib/types";

export default function RemindersPage() {
  const [store, setStore] = useState<Store | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const data: Store = await fetch("/api/posts").then((r) => r.json());
    setStore(data);
  }

  useEffect(() => {
    load();
    const t = setInterval(() => {
      fetch("/api/reminders", { method: "POST" }).then(() => load());
    }, 60 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  async function runNow() {
    setBusy(true);
    setMsg("");
    const res = await fetch("/api/reminders", { method: "POST" });
    const data = await res.json();
    const n = (data.sent as Reminder[]).length;
    if (n === 0) setMsg("Nothing due for a reminder right now.");
    else {
      const undelivered = (data.sent as Reminder[]).filter((r) => !r.sent);
      if (undelivered.length)
        setMsg(
          `${n} logged. Delivery skipped — set SLACK_WEBHOOK_URL or RESEND_API_KEY + REMINDER_TO.`
        );
      else setMsg(`${n} reminder(s) sent.`);
    }
    await load();
    setBusy(false);
  }

  if (!store) return <div className="wrap">Loading…</div>;

  return (
    <div className="wrap">
      <h1>Reminders</h1>
      <p className="note">
        Due tomorrow or already late, status still before Approved. Does not
        change status.
      </p>
      <div className="row-actions" style={{ marginBottom: 18 }}>
        <button type="button" onClick={runNow} disabled={busy}>
          Send due reminders now
        </button>
        {msg ? <span className="note">{msg}</span> : null}
      </div>

      <div className="panel">
        <h2>Log</h2>
        {store.reminders.length === 0 ? (
          <p className="empty">No reminders yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Post</th>
                <th>Owner</th>
                <th>Due</th>
                <th>Status</th>
                <th>Delivery</th>
              </tr>
            </thead>
            <tbody>
              {store.reminders.map((r) => {
                const post = store.posts.find((p) => p.id === r.postId);
                return (
                  <tr key={r.id}>
                    <td>{new Date(r.at).toLocaleString()}</td>
                    <td>
                      <span className="title-cell">
                        {post ? (
                          <span
                            className="dot"
                            style={{ background: post.color }}
                          />
                        ) : null}
                        {r.title}
                      </span>
                    </td>
                    <td>{r.owner}</td>
                    <td>{fmtDate(r.due)}</td>
                    <td>{r.status}</td>
                    <td>
                      {r.via === "none"
                        ? "logged, not delivered"
                        : r.sent
                          ? r.via
                          : `${r.via} failed`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h2>TAT automations</h2>
        <ol className="list">
          <li>
            Due tomorrow and the post is still before Approved → Slack or email
            the owner with the post, the due date, and the current status;
            status stays as it is → saves the brand manager the morning WhatsApp
            chase. (built)
          </li>
          <li>
            A person moves a post to Client review → send the client the
            read-only link → saves the brand manager the “can you look at this”
            message. The client still approves.
          </li>
          <li>
            Monday 09:00 → mail the account lead every post that has missed its
            due date or will miss it this week → saves the lead the weekly read
            of the sheet. They still decide what to do.
          </li>
        </ol>
      </div>

      <div className="panel">
        <h2>At scale</h2>
        <ul className="list">
          <li>
            Cron runs the reminder and the Monday report, because the trigger is
            a clock and the nudge has to go out when nobody has the app open.
          </li>
          <li>
            Slack or email is the delivery, because that is where the team
            already looks. A ping that only exists inside the tool gets missed
            the same way the sheet did.
          </li>
          <li>
            n8n, Zapier, or Apps Script come in later if a client also wants
            WhatsApp or their own sheet updated. Status changes stay in this
            app, so a workflow never approves or publishes a post.
          </li>
        </ul>
      </div>
    </div>
  );
}
