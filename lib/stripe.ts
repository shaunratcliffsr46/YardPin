import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-11-20.acacia",
});

export const PLAN_TO_PRICE: Record<string, { priceId: string; mode: "payment" | "subscription" }> = {
  yard_onetime: {
    priceId: process.env.STRIPE_PRICE_YARD_ONETIME!,
    mode: "payment",
  },
  yard_monthly: {
    priceId: process.env.STRIPE_PRICE_YARD_MONTHLY!,
    mode: "subscription",
  },
  festival_onetime: {
    priceId: process.env.STRIPE_PRICE_FESTIVAL_ONETIME!,
    mode: "payment",
  },
  foodtruck_monthly: {
    priceId: process.env.STRIPE_PRICE_FOODTRUCK_MONTHLY!,
    mode: "subscription",
  },
};

export const PLAN_LABEL: Record<string, string> = {
  yard_onetime: "Yard/Garage/Flea — $1.97 one-time",
  yard_monthly: "Yard/Garage/Flea — $4.97/month",
  festival_onetime: "Festival/Booth — $15.97 one-time",
  foodtruck_monthly: "Food Truck — $20/month",
};
