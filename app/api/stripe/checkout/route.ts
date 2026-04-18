import { NextResponse } from "next/server";
import { stripe, PLAN_TO_PRICE } from "@/lib/stripe";
import { supabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const { listing_id, plan } = await req.json();
  const sb = await supabaseServer();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return NextResponse.json({ error: "not authed" }, { status: 401 });

  const { data: profile } = await sb
    .from("profiles")
    .select("email, referred_by")
    .eq("id", user.id)
    .single();

  const price = PLAN_TO_PRICE[plan];
  if (!price) return NextResponse.json({ error: "bad plan" }, { status: 400 });

  const base = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  // Apply 25%-off-first-month for monthly plans if user signed up with a referral code.
  let discounts: any[] | undefined;
  if (price.mode === "subscription" && profile?.referred_by) {
    const coupon = await stripe.coupons.create({
      percent_off: 25,
      duration: "once",
      name: "Referral 25% off first month",
    });
    discounts = [{ coupon: coupon.id }];
  }

  const session = await stripe.checkout.sessions.create({
    mode: price.mode,
    line_items: [{ price: price.priceId, quantity: 1 }],
    customer_email: profile?.email,
    success_url: `${base}/map?paid=1`,
    cancel_url: `${base}/new?cancelled=1`,
    metadata: { listing_id, user_id: user.id, plan },
    discounts,
    allow_promotion_codes: !discounts,
  });

  return NextResponse.json({ url: session.url });
}
