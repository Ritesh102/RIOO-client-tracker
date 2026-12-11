import { NextRequest, NextResponse } from "next/server";
import { addEvent, readStore } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ events: store.events });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const name = body.name as string;
  if (!name) return NextResponse.json({ error: "Missing name" }, { status: 400 });

  const ev = {
    id: `e${Date.now()}`,
    name,
    at: new Date().toISOString(),
    detail: body.detail as string | undefined,
  };
  await addEvent(ev);
  return NextResponse.json(ev);
}
