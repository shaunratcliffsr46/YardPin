import { NextResponse } from "next/server";
import { sendPush } from "@/lib/push";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

// Admin helper — call with x-admin-secret header to blast a push to all opted-in users.
// POST body: { title, body, url? }
export async function POST(req: Request) {
  const secret = req.headers.get("x-admin-secret");
  if (secret !== process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const payload = await req.json();
  const sb = supabaseAdmin();
  const { data } = await sb.from("profiles").select("push_sub").not("push_sub", "is", null);
  await Promise.all((data || []).map((r: any) => sendPush(r.push_sub, payload)));
  return NextResponse.json({ sent: data?.length || 0 });
}
