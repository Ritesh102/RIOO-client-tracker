"use client";

import { useEffect, useState } from "react";
import {
  fmtDate,
  isLate,
  isOnTrack,
  reelCount,
  staticCount,
  statusPill,
  waitingOn,
  withClient,
} from "@/lib/posts";
import { track } from "@/lib/track";
import { Post, Store } from "@/lib/types";

function Row({ post }: { post: Post }) {
  const late = isLate(post);
  return (
    <tr className={late ? "late" : undefined}>
      <td>
        <span className="title-cell">
          <span className="dot" style={{ background: post.color }} />
          {post.title}
        </span>
      </td>
      <td>
        <span className={`tag ${post.format}`}>{post.format}</span>
      </td>
      <td>{post.owner}</td>
      <td>{fmtDate(post.due)}</td>
      <td>{fmtDate(post.golive)}</td>
      <td>
        <span className={statusPill(post.status, late)}>{post.status}</span>
      </td>
      <td>{waitingOn(post)}</td>
    </tr>
  );
}

function Block({ title, posts }: { title: string; posts: Post[] }) {
  return (
    <section className="panel">
      <h2>
        {title} ({posts.length})
      </h2>
      {posts.length === 0 ? (
        <p className="empty">None.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Post</th>
              <th>Format</th>
              <th>Owner</th>
              <th>Due</th>
              <th>Go-live</th>
              <th>Status</th>
              <th>Waiting on</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p) => (
              <Row key={p.id} post={p} />
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default function Dashboard() {
  const [store, setStore] = useState<Store | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data: Store) => {
        setStore(data);
        track("dashboard_opened");
      });
  }, []);

  if (!store) return <div className="wrap">Loading…</div>;

  const late = store.posts.filter((p) => isLate(p));
  const waitingClient = store.posts.filter((p) => withClient(p) && !isLate(p));
  const onTrack = store.posts.filter((p) => isOnTrack(p) && !withClient(p));
  const reels = reelCount(store.posts);
  const statics = staticCount(store.posts);
  const link =
    typeof window !== "undefined"
      ? `${window.location.origin}/c/${store.token}`
      : `/c/${store.token}`;

  function copyLink() {
    navigator.clipboard.writeText(link).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  return (
    <div className="wrap">
      <h1>
        {store.client} · {store.month}
      </h1>
      <div className="meta">
        <span>
          Reels {reels}/4
          {reels > 4 ? <span className="over"> over retainer</span> : null}
        </span>
        <span>
          Statics {statics}/4
          {statics > 4 ? <span className="over"> over retainer</span> : null}
        </span>
        <button type="button" className="ghost" onClick={copyLink}>
          {copied ? "Copied" : "Copy client link"}
        </button>
      </div>

      <div className="counts">
        <span className="count late">
          <b>{late.length}</b> late
        </span>
        <span className="count client">
          <b>{store.posts.filter(withClient).length}</b> with client
        </span>
        <span className="count ok">
          <b>{onTrack.length + waitingClient.length}</b> on track
        </span>
      </div>

      <Block title="Late" posts={late} />
      <Block title="With client" posts={waitingClient} />
      <Block title="On track" posts={onTrack} />
    </div>
  );
}
