import { NextResponse } from "next/server";
import { sendReminders } from "@/lib/reminders";
import { readStore } from "@/lib/store";

export async function GET() {
  const store = await readStore();
  return NextResponse.json({ reminders: store.reminders });
}

export async function POST() {
  const sent = await sendReminders();
  return NextResponse.json({ sent });
}
