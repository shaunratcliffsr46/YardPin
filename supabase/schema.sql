-- =========================================================
-- YardPin — Supabase schema
-- Paste into Supabase SQL editor and run.
-- =========================================================

create extension if not exists "pgcrypto";
create extension if not exists "postgis";

-- --------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  email text not null,
  address text,
  lat double precision,
  lng double precision,
  referral_code text unique not null default substring(md5(random()::text) for 8),
  referred_by text,
  push_sub jsonb,
  created_at timestamptz not null default now()
);

-- --------- listings ----------
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  slug text unique not null default substring(md5(random()::text) for 10),
  title text not null,
  description text,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  event_start timestamptz not null,
  event_end timestamptz,
  category text not null check (category in ('yard','flea','festival','foodtruck')),
  tags text[] default '{}',
  photos text[] default '{}',
  plan text not null check (plan in ('yard_onetime','yard_monthly','festival_onetime','foodtruck_monthly')),
  paid boolean not null default false,
  stripe_session_id text,
  expires_at timestamptz,
  ai_items text[] default '{}',
  going_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists listings_active_idx on public.listings (paid, expires_at);
create index if not exists listings_geo_idx on public.listings (lat, lng);

-- --------- attendances (I'm Going) ----------
create table if not exists public.attendances (
  listing_id uuid references public.listings(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (listing_id, user_id)
);

-- --------- subscriptions ----------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_sub_id text unique,
  stripe_customer_id text,
  plan text not null,
  status text not null,
  current_period_end timestamptz,
  referrer_credit_applied boolean default false,
  created_at timestamptz default now()
);

-- --------- referrals ----------
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid references public.profiles(id) on delete set null,
  referred_id uuid references public.profiles(id) on delete cascade,
  code text not null,
  reward_status text default 'pending',
  created_at timestamptz default now()
);

-- =========================================================
-- RPC: listings_nearby — fetch active paid listings within radius (miles)
-- =========================================================
create or replace function public.listings_nearby(
  in_lat double precision,
  in_lng double precision,
  radius_miles double precision default 50
) returns setof public.listings
language sql stable as $$
  select * from public.listings
  where paid = true
    and (expires_at is null or expires_at > now())
    and 3959 * acos(
      cos(radians(in_lat)) * cos(radians(lat))
      * cos(radians(lng) - radians(in_lng))
      + sin(radians(in_lat)) * sin(radians(lat))
    ) <= radius_miles;
$$;

-- =========================================================
-- Trigger: increment going_count
-- =========================================================
create or replace function public.bump_going_count() returns trigger
language plpgsql as $$
begin
  if tg_op = 'INSERT' then
    update public.listings set going_count = going_count + 1 where id = new.listing_id;
  elsif tg_op = 'DELETE' then
    update public.listings set going_count = greatest(0, going_count - 1) where id = old.listing_id;
  end if;
  return null;
end; $$;

drop trigger if exists trg_going on public.attendances;
create trigger trg_going
after insert or delete on public.attendances
for each row execute function public.bump_going_count();

-- =========================================================
-- RLS
-- =========================================================
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.attendances enable row level security;
alter table public.subscriptions enable row level security;
alter table public.referrals enable row level security;

-- profiles: user reads/writes own row; public can read name+referral_code
drop policy if exists "profile self" on public.profiles;
create policy "profile self" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "profile public read" on public.profiles;
create policy "profile public read" on public.profiles
  for select using (true);

-- listings: anyone can read active+paid; owner can write
drop policy if exists "listings read" on public.listings;
create policy "listings read" on public.listings
  for select using (paid = true or user_id = auth.uid());

drop policy if exists "listings insert" on public.listings;
create policy "listings insert" on public.listings
  for insert with check (auth.uid() = user_id);

drop policy if exists "listings update" on public.listings;
create policy "listings update" on public.listings
  for update using (auth.uid() = user_id);

-- attendances: user manages their own rows; all reads allowed
drop policy if exists "attend read" on public.attendances;
create policy "attend read" on public.attendances for select using (true);
drop policy if exists "attend write" on public.attendances;
create policy "attend write" on public.attendances
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- subs/referrals: owner only
drop policy if exists "subs self" on public.subscriptions;
create policy "subs self" on public.subscriptions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "ref self" on public.referrals;
create policy "ref self" on public.referrals
  for select using (auth.uid() = referrer_id or auth.uid() = referred_id);

-- =========================================================
-- Storage bucket for listing photos
-- =========================================================
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

drop policy if exists "photo read" on storage.objects;
create policy "photo read" on storage.objects
  for select using (bucket_id = 'listing-photos');

drop policy if exists "photo upload" on storage.objects;
create policy "photo upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'listing-photos');
