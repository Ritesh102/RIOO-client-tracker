"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { fmtDate, statusPill } from "@/lib/posts";
import { track } from "@/lib/track";
import { Post, Status, Store } from "@/lib/types";

const labels: Record<Status, string> = {
  Idea: "In planning",
  Script: "Scripting",
  Shoot: "In production",
  Edit: "In edit",
  "Client review": "Needs your review",
  Approved: "Approved",
  Live: "Live",
};

export default function ClientView() {
  const params = useParams();
  const token = params.token as string;
  const [store, setStore] = useState<Store | null>(null);
  const [bad, setBad] = useState(false);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data: Store) => {
        if (data.token !== token) {
          setBad(true);
          return;
        }
        setStore(data);
        track("client_opened");
      });
  }, [token]);

  if (bad) {
    return (
      <div className="client-wrap">
        <h1>Link not found</h1>
        <p className="note">Ask your brand manager for the current link.</p>
      </div>
    );
  }

  if (!store) return <div className="client-wrap">Loading…</div>;

  return (
    <div className="client-wrap">
      <h1>{store.client}</h1>
      <p className="meta">{store.month} · content calendar</p>

      <div className="panel">
        {store.posts.length === 0 ? (
          <p className="empty">No posts this month.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Post</th>
                <th>Type</th>
                <th>Status</th>
                <th>Go-live</th>
              </tr>
            </thead>
            <tbody>
              {store.posts.map((p: Post) => (
                <tr key={p.id}>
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
                    <span
                      className={statusPill(
                        p.status,
                        p.status === "Client review"
                      )}
                    >
                      {labels[p.status]}
                    </span>
                  </td>
                  <td>{fmtDate(p.golive)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
