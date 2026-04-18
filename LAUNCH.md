# 🚀 YardPin Launch Checklist — ship by Wednesday April 22, 2026

Follow these steps top-to-bottom. No coding required.

---

## 1. Create accounts (free tiers)

| Service | Where | What to copy |
|---|---|---|
| **Supabase** | supabase.com → New project | URL, anon key, service role key |
| **Stripe** (test mode) | dashboard.stripe.com | Secret key, webhook secret |
| **Google AI Studio** | aistudio.google.com/app/apikey | Gemini API key |
| **Vercel** | vercel.com | Connect your GitHub |
| **GitHub** | github.com | You already have the repo |

---

## 2. Run the Supabase schema

1. Open your Supabase project → **SQL editor** → **New query**
2. Paste the full contents of `supabase/schema.sql`
3. Click **Run**
4. Tables `profiles`, `listings`, `attendances`, `subscriptions`, `referrals` will appear in the Table editor.

---

## 3. Create 4 Stripe products (test mode)

Dashboard → **Products** → **+ Add product**

| Product | Price | Price type | Env var name |
|---|---|---|---|
| Yard/Garage/Flea — one-time | $1.97 | One-time | `STRIPE_PRICE_YARD_ONETIME` |
| Yard/Garage/Flea — monthly | $4.97 | Recurring monthly | `STRIPE_PRICE_YARD_MONTHLY` |
| Festival/Booth — one-time | $15.97 | One-time | `STRIPE_PRICE_FESTIVAL_ONETIME` |
| Food Truck — monthly | $20.00 | Recurring monthly | `STRIPE_PRICE_FOODTRUCK_MONTHLY` |

Copy each price ID (starts with `price_…`) — you'll paste them into Vercel.

---

## 4. Generate VAPID keys for web push

```bash
npx web-push generate-vapid-keys
```
Save both keys for Vercel env vars.

---

## 5. Push code to GitHub

From the YardPin folder on your computer:

```bash
git add .
git commit -m "feat: YardPin MVP"
git push -u origin claude/yardpin-pwa-mvp-YZpbN
```

Already on a fresh branch — Claude handles this for you.
In GitHub, open a PR merging `claude/yardpin-pwa-mvp-YZpbN` → `main` **or** set Vercel to deploy from `claude/yardpin-pwa-mvp-YZpbN` directly.

---

## 6. Deploy on Vercel

1. Vercel dashboard → **New project** → pick the repo.
2. Framework preset: **Next.js** (auto-detected).
3. **Environment Variables** — paste every value from `.env.example`:
   - `NEXT_PUBLIC_APP_URL` = `https://yardpin.vercel.app` (or your domain)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET` (placeholder — we'll update after step 7)
   - `STRIPE_PRICE_YARD_ONETIME`
   - `STRIPE_PRICE_YARD_MONTHLY`
   - `STRIPE_PRICE_FESTIVAL_ONETIME`
   - `STRIPE_PRICE_FOODTRUCK_MONTHLY`
   - `GEMINI_API_KEY`
   - `NEXT_PUBLIC_VAPID_PUBLIC_KEY`
   - `VAPID_PRIVATE_KEY`
   - `VAPID_SUBJECT` = `mailto:you@yourdomain.com`
4. Click **Deploy**. Wait ~90 seconds.

---

## 7. Wire up the Stripe webhook

1. Stripe dashboard → **Developers → Webhooks → + Add endpoint**
2. URL: `https://yardpin.vercel.app/api/stripe/webhook`
3. Events: `checkout.session.completed`, `customer.subscription.deleted`
4. Copy the **Signing secret** (`whsec_…`)
5. In Vercel → Settings → Env vars → update `STRIPE_WEBHOOK_SECRET` → **Redeploy**.

---

## 8. Open the live PWA

- Visit `https://yardpin.vercel.app` on your phone.
- Chrome/Android: tap **⋮ → Add to Home Screen**.
- Safari/iOS: tap **Share → Add to Home Screen**.
- Opens fullscreen, native-feeling, dark mode.

---

## 9. View user data

- Supabase dashboard → your project → **Table editor** → `profiles` / `listings` / `attendances`.
- You can filter, sort, export to CSV, or edit rows directly.

---

## 10. Pre-launch test script (5 minutes)

| Test | Steps | Expected |
|---|---|---|
| **Signup** | /signup → fill name, email, phone, address, password | Redirect to /map; profile row with `referral_code` |
| **Create listing** | /new → fill details → pick plan → "Continue to payment" | Stripe test checkout loads |
| **Pay** | Use card `4242 4242 4242 4242`, any future date, any CVC | Redirect back; listing `paid=true`, `expires_at` set |
| **Map pin** | Open /map | Your pin appears; tap → bottom sheet with AI items |
| **Plan route** | /plan → pick tags → Build my route → Start Navigation | Google Maps opens with waypoints |
| **Share link** | In bottom sheet, tap Share | `/sale/<slug>` opens with OG preview |
| **Referral** | Copy `/signup?ref=<code>`, sign up in incognito | New `referrals` row; on monthly checkout, referrer gets 25% coupon |
| **Banner ad** | Visible on /map and /plan | 320×50 bottom banner placeholder |
| **Push** | /profile → Enable push → send via `/api/push/send` | Notification appears |
| **PWA** | Add to home screen | Launches standalone, icon visible |

---

## 11. When you're ready to earn real money

1. Stripe → toggle **Live mode** → create the same 4 products with live prices.
2. Replace `STRIPE_*` env vars with live keys in Vercel.
3. Swap `BannerAd` placeholder for real AdSense code (inline instructions in `components/BannerAd.tsx`).
4. Domain: Vercel → Settings → Domains → add `yardpin.app` (or whatever you buy).
5. Submit to Google / iOS search console; update `NEXT_PUBLIC_APP_URL` to your real domain.

---

**You are live. Go tell your neighbors.** 🗺️🔥
