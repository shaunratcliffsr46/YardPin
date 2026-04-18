import { NextResponse } from "next/server";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const sub = await req.json();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "not authed" }, { status: 401 });
  await sb.from("profiles").update({ push_sub: sub }).eq("id", user.id);
  return NextResponse.json({ ok: true });
}
