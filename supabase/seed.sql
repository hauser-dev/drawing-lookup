insert into public.drawings (sku, title, file_name, file_path)
values
  ('ABC-1234', 'Pump Bracket Assembly', 'ABC-1234.pdf', 'ABC-1234.pdf'),
  ('ZX-9000', 'Valve Housing Detail', 'ZX-9000.pdf', 'ZX-9000.pdf')
on conflict (sku) do update
set
  title = excluded.title,
  file_name = excluded.file_name,
  file_path = excluded.file_path,
  updated_at = timezone('utc', now());
