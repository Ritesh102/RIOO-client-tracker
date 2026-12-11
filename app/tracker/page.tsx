"use client";

import { useEffect, useState } from "react";
import { isLate, reelCount, staticCount } from "@/lib/posts";
import { track } from "@/lib/track";
import { Format, OWNERS, Post, STATUSES, Status, Store } from "@/lib/types";

export default function Tracker() {
  const [store, setStore] = useState<Store | null>(null);
  const [title, setTitle] = useState("");
  const [format, setFormat] = useState<Format>("reel");
  const [owner, setOwner] = useState(OWNERS[0]);
  const [due, setDue] = useState("");
  const [golive, setGolive] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const data: Store = await fetch("/api/posts").then((r) => r.json());
    setStore(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function patch(id: string, body: Record<string, string>) {
    setBusy(true);
    const post = store?.posts.find((p) => p.id === id);
    await fetch("/api/posts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...body }),
    });
    if (body.status && post) {
      track("status_changed", `${post.title} → ${body.status}`);
    }
    await load();
    setBusy(false);
  }

  async function add() {
    if (!title.trim() || !due || !golive) return;
    setBusy(true);
    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, format, owner, due, golive, status: "Idea" }),
    });
    setTitle("");
    setDue("");
    setGolive("");
    await load();
    setBusy(false);
  }

  if (!store) return <div className="wrap">Loading…</div>;

  const reels = reelCount(store.posts);
  const statics = staticCount(store.posts);

  return (
    <div className="wrap">
      <h1>Tracker · {store.client}</h1>
      <p className="meta">
        <span>
          Reels {reels}/4
          {reels > 4 ? <span className="over"> over retainer</span> : null}
        </span>
        <span>
          Statics {statics}/4
          {statics > 4 ? <span className="over"> over retainer</span> : null}
        </span>
      </p>

      <div className="panel">
        {store.posts.length === 0 ? (
          <p className="empty">No posts this month.</p>
        ) : (
          <table className="sheet">
            <thead>
              <tr>
                <th>Post</th>
                <th>Format</th>
                <th>Owner</th>
                <th>Due</th>
                <th>Go-live</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {store.posts.map((p: Post) => {
                const late = isLate(p);
                return (
                  <tr key={p.id} className={late ? "late" : undefined}>
                    <td>
                      <span className="title-cell">
                        <span className="dot" style={{ background: p.color }} />
                        {p.title}
                      </span>
                    </td>
                    <td>
                      <span className={`tag ${p.format}`}>{p.format}</span>
                    </td>
                    <td>
                      <select
                        value={p.owner}
                        disabled={busy}
                        onChange={(e) => patch(p.id, { owner: e.target.value })}
                      >
                        {OWNERS.map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <input
                        type="date"
                        value={p.due}
                        disabled={busy}
                        onChange={(e) => patch(p.id, { due: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        type="date"
                        value={p.golive}
                        disabled={busy}
                        onChange={(e) =>
                          patch(p.id, { golive: e.target.value })
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={p.status}
                        disabled={busy}
                        onChange={(e) =>
                          patch(p.id, { status: e.target.value as Status })
                        }
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="panel">
        <h2>Add post</h2>
        <div className="row-actions">
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value as Format)}
          >
            <option value="reel">reel</option>
            <option value="static">static</option>
          </select>
          <select value={owner} onChange={(e) => setOwner(e.target.value)}>
            {OWNERS.map((o) => (
              <option key={o} value={o}>
                {o}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
          />
          <input
            type="date"
            value={golive}
            onChange={(e) => setGolive(e.target.value)}
          />
          <button type="button" onClick={add} disabled={busy}>
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
