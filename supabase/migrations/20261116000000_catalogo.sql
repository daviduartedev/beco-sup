-- Catálogo: categorias, produtos, fotos e acesso administrativo.
-- Leitura pública só vê produtos publicados. Escrita exige uma conta em public.admins.

begin;

-- Pessoas autorizadas a gerenciar o catálogo (um único nível de permissão).
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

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

-- RLS
alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;

create policy "admins veem o próprio registro" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create policy "categorias são públicas" on public.categories
  for select to anon, authenticated using (true);
create policy "admins criam categorias" on public.categories
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins editam categorias" on public.categories
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins excluem categorias" on public.categories
  for delete to authenticated using ((select public.is_admin()));

create policy "produtos publicados são públicos" on public.products
  for select to anon, authenticated using (status = 'publicado' or (select public.is_admin()));
create policy "admins criam produtos" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins editam produtos" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins excluem produtos" on public.products
  for delete to authenticated using ((select public.is_admin()));

create policy "fotos de produtos publicados são públicas" on public.product_images
  for select to anon, authenticated using (
    (select public.is_admin())
    or exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.status = 'publicado'
    )
  );
create policy "admins criam fotos" on public.product_images
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins editam fotos" on public.product_images
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins excluem fotos" on public.product_images
  for delete to authenticated using ((select public.is_admin()));

-- Storage: bucket privado. Arquivos de produtos publicados podem ser lidos por todos;
-- os de rascunhos e ocultos, só por admins.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create or replace function public.is_public_media(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.products p
    where p.status = 'publicado'
      and (
        p.cover_path = object_name
        or exists (
          select 1 from public.product_images i
          where i.product_id = p.id and i.path = object_name
        )
      )
  );
$$;

revoke all on function public.is_public_media(text) from public;
grant execute on function public.is_public_media(text) to anon, authenticated;

create policy "fotos publicadas ou de admin" on storage.objects
  for select to anon, authenticated using (
    bucket_id = 'produtos' and ((select public.is_admin()) or public.is_public_media(name))
  );
create policy "admins enviam fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admins alteram fotos" on storage.objects
  for update to authenticated using (bucket_id = 'produtos' and (select public.is_admin()));
create policy "admins removem fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'produtos' and (select public.is_admin()));

commit;
