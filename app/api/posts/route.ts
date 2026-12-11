import { NextRequest, NextResponse } from "next/server";
import { nextColor } from "@/lib/posts";
import { addPost, readStore, updatePost } from "@/lib/store";
import { Format, OWNERS, Post, STATUSES, Status } from "@/lib/types";

export async function GET() {
  const store = await readStore();
  return NextResponse.json(store);
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const id = body.id as string;
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const patch: Partial<Post> = {};
  if (body.owner && OWNERS.includes(body.owner)) patch.owner = body.owner;
  if (body.due) patch.due = body.due;
  if (body.golive) patch.golive = body.golive;
  if (body.status && STATUSES.includes(body.status)) {
    patch.status = body.status as Status;
  }
  if (body.title) patch.title = body.title;

  const post = await updatePost(id, patch);
  return NextResponse.json(post);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const title = (body.title as string)?.trim();
  const format = body.format as Format;
  const owner = body.owner as string;
  const due = body.due as string;
  const golive = body.golive as string;
  const status = (body.status as Status) || "Idea";

  if (!title || !format || !owner || !due || !golive) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const store = await readStore();
  const post: Post = {
    id: `p${Date.now()}`,
    title,
    format,
    owner,
    brief: new Date().toISOString().slice(0, 10),
    due,
    golive,
    status,
    color: nextColor(store.posts),
  };

  await addPost(post);
  return NextResponse.json(post);
}
