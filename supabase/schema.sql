create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

drop policy if exists "Public can read products" on public.products;
drop policy if exists "Public can insert products" on public.products;

create policy "Public can read products"
on public.products
for select
to anon
using (true);

create policy "Public can insert products"
on public.products
for insert
to anon
with check (true);

insert into public.products (name, price, stock)
values
  ('Remera Orbitax', 29.99, 12),
  ('Buzo Nebula', 59.50, 8),
  ('Gorra Vector', 19.90, 20)
on conflict do nothing;
