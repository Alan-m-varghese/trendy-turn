-- Trendy Turn (Online Shoppy) — Supabase PostgreSQL Schema
-- Run this file in your Supabase SQL Editor before running seed.sql.

create extension if not exists "pgcrypto";

-- 1. PROFILES (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  saved_addresses jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_profiles_role on public.profiles(role);

-- Auto-create profile row on user signup (Email/Password)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Helper schema + function to check admin role without recursive RLS or PostgREST RPC exposure
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

-- 2. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  subtitle text,
  tag text,
  image_url text,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories(slug);

-- 3. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  base_price numeric(10, 2) not null check (base_price >= 0),
  compare_at_price numeric(10, 2),
  gst_percent integer not null default 18 check (gst_percent >= 0 and gst_percent <= 28),
  sku text,
  tags text[] not null default '{}',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  images jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products(slug);
create index if not exists idx_products_category_id on public.products(category_id);
create index if not exists idx_products_active_featured on public.products(is_active, is_featured);
create index if not exists idx_products_created_at on public.products(created_at desc);

-- 4. PRODUCT VARIANTS
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  sku text not null,
  price numeric(10, 2) check (price is null or price >= 0),
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_product_variants_product_id on public.product_variants(product_id);
create index if not exists idx_product_variants_sku on public.product_variants(sku);

-- 5. COUPONS
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percentage', 'flat')),
  discount_value numeric(10, 2) not null check (discount_value > 0),
  min_order_amount numeric(10, 2) not null default 0,
  max_uses integer,
  used_count integer not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists idx_coupons_code on public.coupons(code);
create index if not exists idx_coupons_active on public.coupons(is_active);

-- 6. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  guest_email text,
  shipping_address jsonb not null,
  subtotal numeric(10, 2) not null check (subtotal >= 0),
  discount_amount numeric(10, 2) not null default 0,
  shipping_fee numeric(10, 2) not null default 0,
  total_amount numeric(10, 2) not null check (total_amount >= 0),
  payment_status text not null default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  order_status text not null default 'Pending' check (order_status in ('Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled')),
  razorpay_order_id text,
  razorpay_payment_id text,
  coupon_code text,
  tracking_courier text,
  tracking_id text,
  internal_note text,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_order_number on public.orders(order_number);
create index if not exists idx_orders_user_id on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(order_status);
create index if not exists idx_orders_created_at on public.orders(created_at desc);

-- 7. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  title text not null,
  variant_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_order_items_product_id on public.order_items(product_id);
create index if not exists idx_order_items_variant_id on public.order_items(variant_id);

-- 8. STORE SETTINGS (Hero Banner config, etc.)
create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- =====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =====================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

-- Profiles: users read/update own profile; admins read/update all
create policy "Users view own profile" on public.profiles
  for select using ((select auth.uid()) = id or (select private.is_admin()));

create policy "Users update own profile" on public.profiles
  for update using ((select auth.uid()) = id or (select private.is_admin()));

-- Categories: public read; admin write
create policy "Public read categories" on public.categories
  for select using (true);

create policy "Admin manage categories" on public.categories
  for all using ((select private.is_admin()));

-- Products: public read active products; admin full access
create policy "Public read active products" on public.products
  for select using (is_active = true or (select private.is_admin()));

create policy "Admin manage products" on public.products
  for all using ((select private.is_admin()));

-- Product variants: public read for active products; admin full access
create policy "Public read variants" on public.product_variants
  for select using (
    exists (
      select 1 from public.products p
      where p.id = product_variants.product_id and (p.is_active = true or (select private.is_admin()))
    )
  );

create policy "Admin manage variants" on public.product_variants
  for all using ((select private.is_admin()));

-- Coupons: public read active coupons (for validation); admin full access
create policy "Public read active coupons" on public.coupons
  for select using (is_active = true or (select private.is_admin()));

create policy "Admin manage coupons" on public.coupons
  for all using ((select private.is_admin()));

-- Orders: users view own orders; anyone can create guest/user orders; admin manages all
create policy "Users view own orders" on public.orders
  for select using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "Authenticated or guest insert orders" on public.orders
  for insert with check ((select auth.uid()) = user_id or user_id is null);

create policy "Admin update orders" on public.orders
  for update using ((select private.is_admin()));

-- Order items: readable if parent order is owned or admin
create policy "Users view own order items" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and (o.user_id = (select auth.uid()) or (select private.is_admin()))
    )
  );

create policy "Insert order items for accessible order" on public.order_items
  for insert with check (true);

-- Store settings: public read; admin write
create policy "Public read store settings" on public.store_settings
  for select using (true);

create policy "Admin manage store settings" on public.store_settings
  for all using ((select private.is_admin()));
