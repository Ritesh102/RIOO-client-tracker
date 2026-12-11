"use client";

import { useMemo, useState } from "react";
import { isLate } from "@/lib/posts";
import { Post } from "@/lib/types";

const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function monthLabel(y: number, m: number) {
  return new Date(y, m, 1).toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

function isoDay(y: number, m: number, d: number) {
  const mm = String(m + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

type Cell = {
  key: string;
  day: number;
  iso: string;
  muted: boolean;
};

export default function Calendar({ posts }: { posts: Post[] }) {
  const start = useMemo(() => {
    const first = posts[0]?.due || todayIso();
    const d = new Date(first + "T12:00:00");
    return { y: d.getFullYear(), m: d.getMonth() };
  }, [posts]);

  const [y, setY] = useState(start.y);
  const [m, setM] = useState(start.m);
  const today = todayIso();

  function shift(delta: number) {
    const d = new Date(y, m + delta, 1);
    setY(d.getFullYear());
    setM(d.getMonth());
  }

  const cells: Cell[] = useMemo(() => {
    const first = new Date(y, m, 1);
    let startDow = first.getDay() - 1;
    if (startDow < 0) startDow = 6;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const prevDays = new Date(y, m, 0).getDate();
    const out: Cell[] = [];

    for (let i = 0; i < startDow; i++) {
      const day = prevDays - startDow + i + 1;
      const d = new Date(y, m - 1, day);
      out.push({
        key: `p${day}`,
        day,
        iso: isoDay(d.getFullYear(), d.getMonth(), day),
        muted: true,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      out.push({
        key: `c${day}`,
        day,
        iso: isoDay(y, m, day),
        muted: false,
      });
    }

    let next = 1;
    while (out.length % 7 !== 0) {
      const d = new Date(y, m + 1, next);
      out.push({
        key: `n${next}`,
        day: next,
        iso: isoDay(d.getFullYear(), d.getMonth(), next),
        muted: true,
      });
      next++;
    }

    return out;
  }, [y, m]);

  const byDue = useMemo(() => {
    const map: Record<string, Post[]> = {};
    for (const p of posts) {
      if (!map[p.due]) map[p.due] = [];
      map[p.due].push(p);
    }
    return map;
  }, [posts]);

  return (
    <div className="panel">
      <div className="cal-head">
        <h2>{monthLabel(y, m)}</h2>
        <div className="cal-nav">
          <button type="button" onClick={() => shift(-1)}>
            Prev
          </button>
          <button type="button" onClick={() => shift(1)}>
            Next
          </button>
        </div>
      </div>

      <div className="cal-grid">
        {DOW.map((d) => (
          <div key={d} className="cal-dow">
            {d}
          </div>
        ))}
        {cells.map((c) => {
          const due = byDue[c.iso] || [];
          return (
            <div
              key={c.key}
              className={[
                "cal-day",
                c.muted ? "muted" : "",
                c.iso === today ? "today" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <div className="cal-num">{c.day}</div>
              {due.map((p) => (
                <span
                  key={p.id}
                  className={`cal-chip${isLate(p) ? " late-chip" : ""}`}
                  style={{ background: p.color }}
                  title={`${p.title} · ${p.owner} · ${p.status}`}
                >
                  {p.title}
                </span>
              ))}
            </div>
          );
        })}
      </div>

      <div className="cal-legend">
        {posts.map((p) => (
          <span key={p.id} className="cal-legend-item">
            <span className="dot" style={{ background: p.color }} />
            {p.title}
          </span>
        ))}
      </div>
    </div>
  );
}
