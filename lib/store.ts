import { promises as fs } from "fs";
import path from "path";
import { Event, Post, Reminder, Store } from "./types";

const file = path.join(process.cwd(), "data", "store.json");

export async function readStore(): Promise<Store> {
  const raw = await fs.readFile(file, "utf8");
  return JSON.parse(raw) as Store;
}

export async function writeStore(store: Store) {
  await fs.writeFile(file, JSON.stringify(store, null, 2));
}

export async function updatePost(id: string, patch: Partial<Post>) {
  const store = await readStore();
  const i = store.posts.findIndex((p) => p.id === id);
  if (i < 0) throw new Error("Post not found");
  store.posts[i] = { ...store.posts[i], ...patch };
  await writeStore(store);
  return store.posts[i];
}

export async function addPost(post: Post) {
  const store = await readStore();
  store.posts.push(post);
  await writeStore(store);
  return post;
}

export async function addReminder(row: Reminder) {
  const store = await readStore();
  store.reminders.unshift(row);
  await writeStore(store);
}

export async function addEvent(ev: Event) {
  const store = await readStore();
  store.events.unshift(ev);
  if (store.events.length > 200) store.events = store.events.slice(0, 200);
  await writeStore(store);
}
