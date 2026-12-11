import { Post, Status } from "./types";

const done: Status[] = ["Approved", "Live"];

export const COLORS = [
  "#7ec8e3",
  "#f4a261",
  "#a8d5a2",
  "#e9a8c5",
  "#b8a9e8",
  "#f2d06b",
  "#82c4b8",
  "#f0a09a",
];

export function nextColor(posts: Post[]) {
  const used = new Set(posts.map((p) => p.color));
  const free = COLORS.find((c) => !used.has(c));
  return free || COLORS[posts.length % COLORS.length];
}

export function statusPill(status: Status, late: boolean) {
  if (late) return "pill late-status";
  if (status === "Client review") return "pill client-status";
  if (status === "Approved" || status === "Live") return "pill done-status";
  return "pill";
}

export function today() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

export function isLate(post: Post, day = today()) {
  if (done.includes(post.status)) return false;
  return post.due < day;
}

export function isOnTrack(post: Post, day = today()) {
  if (done.includes(post.status)) return true;
  return post.due >= day;
}

export function waitingOn(post: Post) {
  if (post.status === "Live") return "—";
  if (post.status === "Client review") return "Client";
  return post.owner;
}

export function withClient(post: Post) {
  return post.status === "Client review";
}

export function fmtDate(iso: string) {
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function reelCount(posts: Post[]) {
  return posts.filter((p) => p.format === "reel").length;
}

export function staticCount(posts: Post[]) {
  return posts.filter((p) => p.format === "static").length;
}

export function needsReminder(post: Post, day = today()) {
  if (done.includes(post.status)) return false;
  const tomorrow = new Date(day + "T12:00:00");
  tomorrow.setDate(tomorrow.getDate() + 1);
  const cutoff = tomorrow.toISOString().slice(0, 10);
  if (post.due > cutoff) return false;
  if (post.lastReminded) {
    const last = new Date(post.lastReminded).getTime();
    if (Date.now() - last < 20 * 60 * 60 * 1000) return false;
  }
  return true;
}
