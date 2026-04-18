import { NextResponse } from "next/server";
import { generateItemsList } from "@/lib/gemini";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const { id, title, description } = await req.json();
  if (!title) return NextResponse.json({ items: [] });

  const sb = supabaseAdmin();
  // Use cached items if present.
  if (id) {
    const { data } = await sb.from("listings").select("ai_items").eq("id", id).maybeSingle();
    if (data?.ai_items?.length) return NextResponse.json({ items: data.ai_items });
  }

  const items = await generateItemsList(title, description || "");
  if (id && items.length) {
    await sb.from("listings").update({ ai_items: items }).eq("id", id);
  }
  return NextResponse.json({ items });
}
