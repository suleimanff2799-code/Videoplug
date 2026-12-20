-- BEST SELLER initial backend schema
-- Run in a NEW Supabase project. This does not use the MarketLedger project.
create extension if not exists pgcrypto;

create table if not exists public.store_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','manager','staff')),
  created_at timestamptz not null default now()
);

create or replace function public.is_store_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.store_admins
    where user_id = auth.uid()
  );
$$;

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category_id uuid references public.categories(id) on delete set null,
  price numeric(12,2) not null check (price >= 0),
  content_size numeric(12,2) not null check (content_size >= 0),
  content_size_unit text not null check (content_size_unit in ('MB','GB')),
  cover_url text not null,
  cover_type text not null default 'image' check (cover_type in ('image','video')),
  preview_url text not null,
  preview_type text not null default 'image' check (preview_type in ('image','video')),
  label text,
  status text not null default 'draft' check (status in ('draft','published')),
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Deliberately no downloadable-product-file field or bucket.

create table if not exists public.payment_methods (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  enabled boolean not null default false,
  instructions text not null default '',
  sort_order integer not null default 0
);

create table if not exists public.contact_channels (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  url text not null,
  enabled boolean not null default false,
  is_default boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  code text not null unique,
  discount_percent numeric(5,2) not null check (discount_percent > 0 and discount_percent <= 100),
  enabled boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  shop_name text not null default 'BEST SELLER',
  tagline text not null default 'Good finds. Thoughtfully collected.',
  description text not null default '',
  currency text not null default 'NGN',
  updated_at timestamptz not null default now()
);
insert into public.store_settings(id) values (1) on conflict (id) do nothing;

create sequence if not exists public.order_reference_seq start 1;
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  payment_method text not null,
  amount numeric(12,2) not null check (amount >= 0),
  status text not null default 'Pending'
    check (status in ('Pending','Awaiting Payment','Payment Received','Processing','Completed','Cancelled','Refunded')),
  created_at timestamptz not null default now()
);
-- Intentionally no customer name, email, phone, address, or account fields.

alter table public.store_admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.payment_methods enable row level security;
alter table public.contact_channels enable row level security;
alter table public.promotions enable row level security;
alter table public.store_settings enable row level security;
alter table public.orders enable row level security;

create policy "Admins manage admin roster" on public.store_admins
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public read categories" on public.categories
for select to anon, authenticated using (true);
create policy "Admins manage categories" on public.categories
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public read published products" on public.products
for select to anon, authenticated using (status = 'published' or public.is_store_admin());
create policy "Admins manage products" on public.products
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public read enabled payment methods" on public.payment_methods
for select to anon, authenticated using (enabled or public.is_store_admin());
create policy "Admins manage payment methods" on public.payment_methods
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public read enabled contact channels" on public.contact_channels
for select to anon, authenticated using (enabled or public.is_store_admin());
create policy "Admins manage contact channels" on public.contact_channels
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public read active promotions" on public.promotions
for select to anon, authenticated using (
  (enabled and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now()))
  or public.is_store_admin()
);
create policy "Admins manage promotions" on public.promotions
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public read store settings" on public.store_settings
for select to anon, authenticated using (true);
create policy "Admins manage store settings" on public.store_settings
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create policy "Public create order enquiries" on public.orders
for insert to anon, authenticated with check (
  status = 'Pending' and amount >= 0 and length(reference) between 8 and 24
);
create policy "Admins read orders" on public.orders
for select to authenticated using (public.is_store_admin());
create policy "Admins update orders" on public.orders
for update to authenticated using (public.is_store_admin()) with check (public.is_store_admin());

create or replace function public.create_order_enquiry(
  p_product_id uuid,
  p_payment_method text
) returns table(order_reference text, order_amount numeric, order_product_name text)
language plpgsql security definer set search_path = public
as $$
declare
  v_product public.products%rowtype;
  v_ref text;
begin
  select * into v_product from public.products
  where id = p_product_id and status = 'published';
  if not found then raise exception 'Product unavailable'; end if;
  if length(trim(coalesce(p_payment_method,''))) = 0 then raise exception 'Payment method required'; end if;
  v_ref := 'BS-' || lpad(nextval('public.order_reference_seq')::text, 6, '0');
  insert into public.orders(reference, product_id, product_name, payment_method, amount)
  values (v_ref, v_product.id, v_product.name, trim(p_payment_method), v_product.price);
  return query select v_ref, v_product.price, v_product.name;
end;
$$;
grant execute on function public.create_order_enquiry(uuid,text) to anon, authenticated;

-- Media bucket is for public-facing cover/preview assets only.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('product-media','product-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm'])
on conflict (id) do nothing;

create policy "Public view product media" on storage.objects
for select to anon, authenticated using (bucket_id = 'product-media');
create policy "Admins upload product media" on storage.objects
for insert to authenticated with check (bucket_id = 'product-media' and public.is_store_admin());
create policy "Admins update product media" on storage.objects
for update to authenticated using (bucket_id = 'product-media' and public.is_store_admin())
with check (bucket_id = 'product-media' and public.is_store_admin());
create policy "Admins delete product media" on storage.objects
for delete to authenticated using (bucket_id = 'product-media' and public.is_store_admin());
