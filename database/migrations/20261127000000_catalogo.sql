begin;

create table public.admins (
  user_id text primary key,
  created_at timestamptz not null default now()
);
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null unique check (char_length(btrim(name)) between 1 and 60),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  brand text not null check (char_length(btrim(brand)) between 1 and 80),
  category_id uuid not null references public.categories (id) on delete restrict,
  size text check (size is null or char_length(size) <= 40),
  flavor text check (flavor is null or char_length(flavor) <= 60),
  description text check (description is null or char_length(description) <= 2000),
  price_cents integer check (price_cents is null or price_cents between 0 and 10000000),
  availability text check (availability in ('disponivel', 'indisponivel')),
  status text not null default 'rascunho' check (status in ('rascunho', 'publicado', 'oculto')),
  cover_path text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Publicar exige disponibilidade escolhida e foto de capa.
  constraint products_publicavel check (
    status <> 'publicado' or (availability is not null and cover_path is not null)
  )
);

create index products_category_idx on public.products (category_id);
create index products_status_idx on public.products (status, position);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  path text not null unique,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, position);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
revoke all on public.admins, public.categories, public.products, public.product_images from public;

commit;