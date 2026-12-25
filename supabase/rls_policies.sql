-- ============================================================================
-- Trendy Turn (Online Shoppy) — Strict PostgreSQL Row-Level Security (RLS)
-- Safe to run repeatedly (idempotent: drops and recreates all policies).
-- ============================================================================

-- Helper: private schema function so it is not exposed via PostgREST RPC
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
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

drop function if exists public.is_admin();

-- Least-privilege table grants for Supabase Data API roles
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.products, public.product_variants, public.store_settings, public.coupons to anon;
grant select, insert, update, delete on public.categories, public.products, public.product_variants, public.store_settings, public.coupons to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.orders, public.order_items to authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

-- Ensure RLS is enabled on every table
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

-- ============================================================================
-- 1. PROFILES
--    - Customers can SELECT and UPDATE only their own profile (cannot change role)
--    - Admins can SELECT and UPDATE any profile
-- ============================================================================
drop policy if exists "Users view own profile" on public.profiles;
drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "profiles_select_own_or_admin" on public.profiles;
drop policy if exists "profiles_update_own_or_admin" on public.profiles;

create policy "profiles_select_own_or_admin"
  on public.profiles
  for select
  using ((select auth.uid()) = id or (select private.is_admin()));

create policy "profiles_update_own_or_admin"
  on public.profiles
  for update
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check (
    (select private.is_admin())
    or (
      (select auth.uid()) = id
      and role = (
        select p.role from public.profiles p where p.id = (select auth.uid())
      )
    )
  );

-- ============================================================================
-- 2. CATEGORIES
--    - Public can SELECT categories
--    - Only role = 'admin' can INSERT, UPDATE, DELETE
-- ============================================================================
drop policy if exists "Public read categories" on public.categories;
drop policy if exists "Admin manage categories" on public.categories;
drop policy if exists "categories_select_public" on public.categories;
drop policy if exists "categories_admin_insert" on public.categories;
drop policy if exists "categories_admin_update" on public.categories;
drop policy if exists "categories_admin_delete" on public.categories;

create policy "categories_select_public"
  on public.categories
  for select
  using (true);

create policy "categories_admin_insert"
  on public.categories
  for insert
  with check ((select private.is_admin()));

create policy "categories_admin_update"
  on public.categories
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "categories_admin_delete"
  on public.categories
  for delete
  using ((select private.is_admin()));

-- ============================================================================
-- 3. PRODUCTS
--    - Public can only SELECT active products (is_active = true)
--    - Only role = 'admin' can SELECT drafts or INSERT, UPDATE, DELETE
-- ============================================================================
drop policy if exists "Public read active products" on public.products;
drop policy if exists "Admin manage products" on public.products;
drop policy if exists "products_select_active_or_admin" on public.products;
drop policy if exists "products_admin_insert" on public.products;
drop policy if exists "products_admin_update" on public.products;
drop policy if exists "products_admin_delete" on public.products;

create policy "products_select_active_or_admin"
  on public.products
  for select
  using (is_active = true or (select private.is_admin()));

create policy "products_admin_insert"
  on public.products
  for insert
  with check ((select private.is_admin()));

create policy "products_admin_update"
  on public.products
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "products_admin_delete"
  on public.products
  for delete
  using ((select private.is_admin()));

-- ============================================================================
-- 4. PRODUCT VARIANTS
--    - Public can only SELECT variants belonging to active products
--    - Only role = 'admin' can INSERT, UPDATE, DELETE
-- ============================================================================
drop policy if exists "Public read variants" on public.product_variants;
drop policy if exists "Admin manage variants" on public.product_variants;
drop policy if exists "variants_select_active_or_admin" on public.product_variants;
drop policy if exists "variants_admin_insert" on public.product_variants;
drop policy if exists "variants_admin_update" on public.product_variants;
drop policy if exists "variants_admin_delete" on public.product_variants;

create policy "variants_select_active_or_admin"
  on public.product_variants
  for select
  using (
    (select private.is_admin())
    or exists (
      select 1
      from public.products p
      where p.id = product_variants.product_id
        and p.is_active = true
    )
  );

create policy "variants_admin_insert"
  on public.product_variants
  for insert
  with check ((select private.is_admin()));

create policy "variants_admin_update"
  on public.product_variants
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "variants_admin_delete"
  on public.product_variants
  for delete
  using ((select private.is_admin()));

-- ============================================================================
-- 5. COUPONS
--    - Public can SELECT only currently active, unexpired coupons (for validation)
--    - Only role = 'admin' can INSERT, UPDATE, DELETE
-- ============================================================================
drop policy if exists "Public read active coupons" on public.coupons;
drop policy if exists "Admin manage coupons" on public.coupons;
drop policy if exists "coupons_select_active_or_admin" on public.coupons;
drop policy if exists "coupons_admin_insert" on public.coupons;
drop policy if exists "coupons_admin_update" on public.coupons;
drop policy if exists "coupons_admin_delete" on public.coupons;

create policy "coupons_select_active_or_admin"
  on public.coupons
  for select
  using (
    (select private.is_admin())
    or (
      is_active = true
      and (expires_at is null or expires_at > now())
    )
  );

create policy "coupons_admin_insert"
  on public.coupons
  for insert
  with check ((select private.is_admin()));

create policy "coupons_admin_update"
  on public.coupons
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "coupons_admin_delete"
  on public.coupons
  for delete
  using ((select private.is_admin()));

-- ============================================================================
-- 6. ORDERS
--    - Authenticated customers can only SELECT their own orders (user_id = (select auth.uid()))
--    - Authenticated customers can INSERT orders only for themselves (or service role for guests)
--    - Only role = 'admin' can UPDATE fulfillment status/tracking or DELETE orders
-- ============================================================================
drop policy if exists "Users view own orders" on public.orders;
drop policy if exists "Authenticated or guest insert orders" on public.orders;
drop policy if exists "Admin update orders" on public.orders;
drop policy if exists "orders_select_own_or_admin" on public.orders;
drop policy if exists "orders_insert_own_or_admin" on public.orders;
drop policy if exists "orders_admin_update" on public.orders;
drop policy if exists "orders_admin_delete" on public.orders;

create policy "orders_select_own_or_admin"
  on public.orders
  for select
  using (
    (select private.is_admin())
    or ((select auth.uid()) is not null and (select auth.uid()) = user_id)
  );

create policy "orders_insert_own_or_admin"
  on public.orders
  for insert
  with check (
    (select private.is_admin())
    or ((select auth.uid()) is not null and (select auth.uid()) = user_id)
  );

create policy "orders_admin_update"
  on public.orders
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "orders_admin_delete"
  on public.orders
  for delete
  using ((select private.is_admin()));

-- ============================================================================
-- 7. ORDER ITEMS
--    - Authenticated customers can only SELECT items belonging to their own orders
--    - Only order owner (during checkout) or admin can INSERT
--    - Only role = 'admin' can UPDATE or DELETE
-- ============================================================================
drop policy if exists "Users view own order items" on public.order_items;
drop policy if exists "Insert order items for accessible order" on public.order_items;
drop policy if exists "order_items_select_own_or_admin" on public.order_items;
drop policy if exists "order_items_insert_own_or_admin" on public.order_items;
drop policy if exists "order_items_admin_update" on public.order_items;
drop policy if exists "order_items_admin_delete" on public.order_items;

create policy "order_items_select_own_or_admin"
  on public.order_items
  for select
  using (
    (select private.is_admin())
    or exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id is not null
        and o.user_id = (select auth.uid())
    )
  );

create policy "order_items_insert_own_or_admin"
  on public.order_items
  for insert
  with check (
    (select private.is_admin())
    or exists (
      select 1
      from public.orders o
      where o.id = order_items.order_id
        and o.user_id is not null
        and o.user_id = (select auth.uid())
    )
  );

create policy "order_items_admin_update"
  on public.order_items
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "order_items_admin_delete"
  on public.order_items
  for delete
  using ((select private.is_admin()));

-- ============================================================================
-- 8. STORE SETTINGS (Hero Banner, etc.)
--    - Public can SELECT store settings
--    - Only role = 'admin' can INSERT, UPDATE, DELETE
-- ============================================================================
drop policy if exists "Public read store settings" on public.store_settings;
drop policy if exists "Admin manage store settings" on public.store_settings;
drop policy if exists "store_settings_select_public" on public.store_settings;
drop policy if exists "store_settings_admin_insert" on public.store_settings;
drop policy if exists "store_settings_admin_update" on public.store_settings;
drop policy if exists "store_settings_admin_delete" on public.store_settings;

create policy "store_settings_select_public"
  on public.store_settings
  for select
  using (true);

create policy "store_settings_admin_insert"
  on public.store_settings
  for insert
  with check ((select private.is_admin()));

create policy "store_settings_admin_update"
  on public.store_settings
  for update
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "store_settings_admin_delete"
  on public.store_settings
  for delete
  using ((select private.is_admin()));
