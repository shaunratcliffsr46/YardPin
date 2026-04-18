import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type Stripe from "stripe";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature")!;
  const raw = await req.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (e: any) {
    return NextResponse.json({ error: `Bad sig: ${e.message}` }, { status: 400 });
  }

  const sb = supabaseAdmin();

  if (event.type === "checkout.session.completed") {
    const s = event.data.object as Stripe.Checkout.Session;
    const { listing_id, user_id, plan } = s.metadata || {};
    if (listing_id) {
      // Compute expires_at = event_start + 7 days.
      const { data: listing } = await sb
        .from("listings")
        .select("event_start")
        .eq("id", listing_id)
        .single();
      const start = listing?.event_start ? new Date(listing.event_start) : new Date();
      const expires = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);

      await sb
        .from("listings")
        .update({
          paid: true,
          stripe_session_id: s.id,
          expires_at: expires.toISOString(),
        })
        .eq("id", listing_id);
    }

    // Track subscription + handle referrer 25% credit on next cycle.
    if (s.mode === "subscription" && s.subscription && user_id) {
      const subId = typeof s.subscription === "string" ? s.subscription : s.subscription.id;
      await sb.from("subscriptions").upsert({
        user_id,
        stripe_sub_id: subId,
        stripe_customer_id: typeof s.customer === "string" ? s.customer : s.customer?.id,
        plan: plan || "monthly",
        status: "active",
      });

      const { data: prof } = await sb
        .from("profiles")
        .select("referred_by")
        .eq("id", user_id)
        .single();

      if (prof?.referred_by) {
        const { data: referrer } = await sb
          .from("profiles")
          .select("id")
          .eq("referral_code", prof.referred_by)
          .maybeSingle();

        if (referrer?.id) {
          // Find referrer's active Stripe subscription; attach a 25% coupon to next invoice.
          const { data: refSub } = await sb
            .from("subscriptions")
            .select("stripe_sub_id, referrer_credit_applied")
            .eq("user_id", referrer.id)
            .eq("status", "active")
            .maybeSingle();

          if (refSub?.stripe_sub_id && !refSub.referrer_credit_applied) {
            const coupon = await stripe.coupons.create({
              percent_off: 25,
              duration: "once",
              name: "Referral reward — 25% off next month",
            });
            await stripe.subscriptions.update(refSub.stripe_sub_id, { coupon: coupon.id });
            await sb
              .from("subscriptions")
              .update({ referrer_credit_applied: true })
              .eq("stripe_sub_id", refSub.stripe_sub_id);
            await sb
              .from("referrals")
              .update({ reward_status: "credited" })
              .eq("referred_id", user_id);
          }
        }
      }
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const sub = event.data.object as Stripe.Subscription;
    await sb.from("subscriptions").update({ status: "canceled" }).eq("stripe_sub_id", sub.id);
  }

  return NextResponse.json({ received: true });
}
