-- Shared BEST SELLER storefront data. Admin-only configuration is kept separate
-- from the public catalogue so drafts and private workspace data are never exposed.
create table if not exists public.storefront_config (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.store_admin_config (
  id integer primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.storefront_config enable row level security;
alter table public.store_admin_config enable row level security;
drop policy if exists "Public read storefront config" on public.storefront_config;
create policy "Public read storefront config" on public.storefront_config
for select to anon, authenticated using (true);
drop policy if exists "Admins manage storefront config" on public.storefront_config;
create policy "Admins manage storefront config" on public.storefront_config
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
drop policy if exists "Admins manage private store config" on public.store_admin_config;
create policy "Admins manage private store config" on public.store_admin_config
for all to authenticated using (public.is_store_admin()) with check (public.is_store_admin());
insert into public.storefront_config(id,data) values (1,'{"products":[],"categories":[],"payments":[],"channels":[],"promos":[],"settings":{}}'::jsonb)
on conflict (id) do nothing;
insert into public.store_admin_config(id,data) values (1,'{"products":[],"categories":["Popular","New Arrivals","Collections"],"payments":["Venmo"],"channels":[],"promos":[],"settings":{"shopName":"BEST SELLER","tagline":"Good finds. Thoughtfully collected.","description":"A carefully selected place for digital resources, creative tools and useful things.","currency":"NGN"}}'::jsonb)
on conflict (id) do nothing;

grant select on public.storefront_config to anon, authenticated;
grant insert, update on public.storefront_config to authenticated;
grant select, insert, update on public.store_admin_config to authenticated;
