-- Safari Atlas — initial schema (Supabase / Postgres)
-- Run this once in the Supabase SQL Editor (Dashboard → SQL Editor → New query → paste → Run).
-- Privacy-first: Row Level Security is ON for every table. Lodges are public-readable;
-- everything tied to a user (profile, visits, wishlist, friendships) is private to that user.
-- Friend-visibility policies (letting confirmed friends see each other's stays) come later,
-- when we build the Friends feature — for now everything personal is owner-only.

-- ──────────────────────────────────────────────────────────────────────────
-- LODGES  (the public catalogue)
-- ──────────────────────────────────────────────────────────────────────────
create table if not exists public.lodges (
  id                    text primary key,
  name                  text not null,
  slug                  text not null unique,
  operator              text,
  country               text not null,
  region                text,
  reserve               text,
  lat                   double precision not null,
  lng                   double precision not null,
  hero_image            text,
  short_description     text,
  habitat_tags          text[] not null default '{}',
  wildlife_tags         text[] not null default '{}',
  activity_tags         text[] not null default '{}',
  malaria_status        text check (malaria_status in ('free','low','area')),
  child_min_age         int,
  airstrip_code         text,
  road_transfer_minutes int,
  website               text,
  price_band            text check (price_band in ('entry','mid','premium','ultraluxe')),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- ──────────────────────────────────────────────────────────────────────────
-- PROFILES  (1:1 with Supabase auth users)
-- ──────────────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  display_name  text,
  avatar_url    text,
  home_country  text,
  bio           text,
  created_at    timestamptz not null default now()
);

-- ──────────────────────────────────────────────────────────────────────────
-- VISITS  (the private journal — "My Camps")
-- ──────────────────────────────────────────────────────────────────────────
create table if not exists public.visits (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users(id) on delete cascade,
  lodge_id            text not null references public.lodges(id),
  start_date          date,
  end_date            date,
  room_type           text,
  companions          text,
  rating_overall      int check (rating_overall  between 1 and 5),
  rating_food         int check (rating_food     between 1 and 5),
  rating_guiding      int check (rating_guiding  between 1 and 5),
  rating_wildlife     int check (rating_wildlife between 1 and 5),
  rating_value        int check (rating_value    between 1 and 5),
  notes               text,
  would_return        boolean,
  hidden_from_friends boolean not null default false,
  created_at          timestamptz not null default now()
);
create index if not exists idx_visits_user  on public.visits(user_id);
create index if not exists idx_visits_lodge on public.visits(lodge_id);

-- ──────────────────────────────────────────────────────────────────────────
-- FRIENDSHIPS  (privacy-bounded social graph)
-- ──────────────────────────────────────────────────────────────────────────
create table if not exists public.friendships (
  user_id    uuid not null references auth.users(id) on delete cascade,
  friend_id  uuid not null references auth.users(id) on delete cascade,
  status     text not null check (status in ('pending','confirmed','blocked')) default 'pending',
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id)
);
create index if not exists idx_friendships_friend on public.friendships(friend_id);

-- ──────────────────────────────────────────────────────────────────────────
-- WISHLIST
-- ──────────────────────────────────────────────────────────────────────────
create table if not exists public.wishlist (
  user_id    uuid not null references auth.users(id) on delete cascade,
  lodge_id   text not null references public.lodges(id),
  created_at timestamptz not null default now(),
  primary key (user_id, lodge_id)
);

-- ──────────────────────────────────────────────────────────────────────────
-- ROW LEVEL SECURITY
-- ──────────────────────────────────────────────────────────────────────────
alter table public.lodges      enable row level security;
alter table public.profiles    enable row level security;
alter table public.visits      enable row level security;
alter table public.friendships enable row level security;
alter table public.wishlist    enable row level security;

-- Lodges: readable by anyone (the catalogue is public reference data)
drop policy if exists "Lodges are viewable by everyone" on public.lodges;
create policy "Lodges are viewable by everyone"
  on public.lodges for select using (true);

-- Profiles: a user can read/insert/update only their own row
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Visits: owner-only (full CRUD)
drop policy if exists "Owner can select visits" on public.visits;
create policy "Owner can select visits" on public.visits for select using (auth.uid() = user_id);
drop policy if exists "Owner can insert visits" on public.visits;
create policy "Owner can insert visits" on public.visits for insert with check (auth.uid() = user_id);
drop policy if exists "Owner can update visits" on public.visits;
create policy "Owner can update visits" on public.visits for update using (auth.uid() = user_id);
drop policy if exists "Owner can delete visits" on public.visits;
create policy "Owner can delete visits" on public.visits for delete using (auth.uid() = user_id);

-- Wishlist: owner-only
drop policy if exists "Owner can select wishlist" on public.wishlist;
create policy "Owner can select wishlist" on public.wishlist for select using (auth.uid() = user_id);
drop policy if exists "Owner can insert wishlist" on public.wishlist;
create policy "Owner can insert wishlist" on public.wishlist for insert with check (auth.uid() = user_id);
drop policy if exists "Owner can delete wishlist" on public.wishlist;
create policy "Owner can delete wishlist" on public.wishlist for delete using (auth.uid() = user_id);

-- Friendships: visible to/managed by either side of the relationship
drop policy if exists "View own friendships" on public.friendships;
create policy "View own friendships"
  on public.friendships for select using (auth.uid() = user_id or auth.uid() = friend_id);
drop policy if exists "Create friendship requests" on public.friendships;
create policy "Create friendship requests"
  on public.friendships for insert with check (auth.uid() = user_id);
drop policy if exists "Update own friendships" on public.friendships;
create policy "Update own friendships"
  on public.friendships for update using (auth.uid() = user_id or auth.uid() = friend_id);
drop policy if exists "Delete own friendships" on public.friendships;
create policy "Delete own friendships"
  on public.friendships for delete using (auth.uid() = user_id or auth.uid() = friend_id);

-- ──────────────────────────────────────────────────────────────────────────
-- AUTO-CREATE a profile row whenever a new auth user signs up
-- ──────────────────────────────────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ──────────────────────────────────────────────────────────────────────────
-- SEED: the 6 marquee lodges
-- ──────────────────────────────────────────────────────────────────────────
insert into public.lodges
  (id, name, slug, operator, country, region, reserve, lat, lng, short_description,
   habitat_tags, wildlife_tags, activity_tags, malaria_status, child_min_age, airstrip_code, website, price_band)
values
  ('lodge_sasakwa','Singita Sasakwa Lodge','singita-sasakwa','Singita','Tanzania','Northern Tanzania','Grumeti Reserves',
   -2.0833,34.1500,'Edwardian manor perched above the Serengeti plains.',
   array['savanna','plains'], array['big-five','wildebeest-migration','cheetah'], array['game-drives','walking','balloon'],
   'area',null,'SSY','https://www.singita.com/lodge/singita-sasakwa-lodge/','ultraluxe'),
  ('lodge_mombo','Wilderness Mombo Camp','wilderness-mombo','Wilderness','Botswana','Okavango Delta','Moremi Game Reserve',
   -19.2530,22.7780,'Iconic delta camp on the predator-rich Mombo concession.',
   array['delta','floodplain','savanna'], array['leopard','lion','elephant','wild-dog'], array['game-drives','mokoro','walking'],
   'area',8,'MOM','https://wildernessdestinations.com/camps/mombo-camp/','ultraluxe'),
  ('lodge_phinda_mountain','andBeyond Phinda Mountain Lodge','andbeyond-phinda-mountain','andBeyond','South Africa','KwaZulu-Natal','Phinda Private Game Reserve',
   -27.8267,32.3367,'Family-friendly lodge in seven distinct habitats, malaria-free.',
   array['bushveld','sand-forest'], array['big-five','cheetah','black-rhino'], array['game-drives','walking','cultural-visits'],
   'free',null,'PZL','https://www.andbeyond.com/our-lodges/africa/south-africa/phinda-private-game-reserve/andbeyond-phinda-mountain-lodge/','premium'),
  ('lodge_sasaab','Sasaab','sasaab','The Safari Collection','Kenya','Northern Kenya','Westgate Conservancy',
   0.5800,37.4800,'Moroccan-influenced lodge above the Ewaso Nyiro river in Samburu.',
   array['desert','riverine'], array['reticulated-giraffe','grevy-zebra','elephant'], array['game-drives','camel-rides','walking'],
   'low',6,'KAL','https://thesafaricollection.com/properties/sasaab/','premium'),
  ('lodge_motse','Tswalu The Motse','tswalu-the-motse','Tswalu','South Africa','Northern Cape','Tswalu Kalahari Reserve',
   -27.2333,22.4167,'South Africa''s largest private reserve, in the southern Kalahari.',
   array['semi-desert','savanna'], array['aardvark','pangolin','black-maned-lion','meerkat'], array['game-drives','walking','horseback','habituated-meerkats'],
   'free',null,'TSW','https://tswalu.com/the-motse/','ultraluxe'),
  ('lodge_pamushana','Singita Pamushana Lodge','singita-pamushana','Singita','Zimbabwe','Lowveld','Malilangwe Wildlife Reserve',
   -21.0667,31.7833,'Cliffside lodge over a private 130,000-acre conservation reserve.',
   array['lowveld','sandstone-kopjes'], array['big-five','wild-dog','black-rhino'], array['game-drives','walking','fishing','art-rock-tours'],
   'low',null,'BFO','https://www.singita.com/lodge/singita-pamushana-lodge/','ultraluxe')
on conflict (id) do nothing;
