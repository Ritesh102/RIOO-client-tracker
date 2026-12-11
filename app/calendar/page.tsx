"use client";

import { useEffect, useState } from "react";
import Calendar from "@/components/Calendar";
import { Store } from "@/lib/types";

export default function CalendarPage() {
  const [store, setStore] = useState<Store | null>(null);

  useEffect(() => {
    fetch("/api/posts")
      .then((r) => r.json())
      .then((data: Store) => setStore(data));
  }, []);

  if (!store) return <div className="wrap">Loading…</div>;

  return (
    <div className="wrap">
      <h1>
        {store.client} · {store.month}
      </h1>
      <p className="meta">Due dates by deliverable</p>
      <Calendar posts={store.posts} />
    </div>
  );
}
