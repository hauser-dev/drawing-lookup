create extension if not exists pgcrypto;

create table if not exists public.drawings (
  id uuid primary key default gen_random_uuid(),
  sku text not null,
  title text,
  file_name text not null,
  file_path text not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint drawings_sku_uppercase check (sku = upper(sku)),
  constraint drawings_file_name_pdf check (right(lower(file_name), 4) = '.pdf'),
  constraint drawings_file_path_pdf check (right(lower(file_path), 4) = '.pdf')
);

create unique index if not exists drawings_sku_key on public.drawings (sku);
create unique index if not exists drawings_file_path_key on public.drawings (file_path);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists drawings_set_updated_at on public.drawings;
create trigger drawings_set_updated_at
before update on public.drawings
for each row
execute function public.set_updated_at();

alter table public.drawings enable row level security;

drop policy if exists "Authenticated users can read drawings" on public.drawings;
create policy "Authenticated users can read drawings"
on public.drawings
for select
to authenticated
using (true);

drop policy if exists "Service role can manage drawings" on public.drawings;
create policy "Service role can manage drawings"
on public.drawings
for all
to service_role
using (true)
with check (true);

comment on table public.drawings is 'Maps a product SKU to the storage path of its drawing PDF.';
comment on column public.drawings.sku is 'Normalized uppercase SKU used by the mobile app for lookup.';
comment on column public.drawings.file_path is 'Full path inside the Supabase Storage bucket, such as ABC-1234.pdf or archived/ABC-1234.pdf.';
