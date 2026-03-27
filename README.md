# Drawing Lookup

Minimal Android-focused Expo app for:

- entering a SKU manually
- scanning a barcode that contains the SKU
- looking up a matching PDF drawing by filename
- opening the drawing in a zoomable viewer

## How it works

The app now uses Supabase.
It normalizes the entered SKU, queries a `drawings` table, and loads the PDF from a Supabase Storage bucket.

## Supabase setup

1. Create a Supabase project.
2. Create a storage bucket named `drawings`.
3. Upload your PDF files into that bucket.
4. Run the migration in [supabase/migrations/20260327_create_drawings.sql](C:\Users\abida\OneDrive - Hauser Industries\Desktop\Github\drawing_lookup\supabase\migrations\20260327_create_drawings.sql).
5. Optionally run the sample seed in [supabase/seed.sql](C:\Users\abida\OneDrive - Hauser Industries\Desktop\Github\drawing_lookup\supabase\seed.sql).
6. Copy `.env.example` to `.env` and fill in your Supabase values.

## Migration

```sql
-- Run the file in supabase/migrations/20260327_create_drawings.sql
```

The migration creates:

- the `public.drawings` table
- unique indexes for `sku` and `file_path`
- `created_at` and `updated_at` timestamps
- a trigger to keep `updated_at` fresh
- row level security policies for authenticated app reads
- validation checks so SKUs stay uppercase and files stay `.pdf`

## Storage setup

Recommended bucket settings:

- bucket name: `drawings`
- access: private

The app now supports signed URLs by default, so the bucket does not need to be public.

If you prefer a public bucket, set:

```bash
EXPO_PUBLIC_SUPABASE_USE_SIGNED_URLS=false
```

If you place files in folders inside the bucket, set `file_path` to the full storage path such as `archived/ABC-1234.pdf`.

## Environment variables

Create a `.env` file:

```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
EXPO_PUBLIC_SUPABASE_DRAWINGS_BUCKET=drawings
EXPO_PUBLIC_SUPABASE_USE_SIGNED_URLS=true
EXPO_PUBLIC_SUPABASE_SIGNED_URL_EXPIRES_IN=3600
```

## Notes

- Store `sku` in uppercase to match the app's normalization behavior.
- The mobile app uses the `authenticated` role, so sign-in should be added before production if you keep row level security enabled as written.
- For a quick internal rollout, you can temporarily relax the `select` policy, but keeping login in place is safer.

## Recommended next Supabase steps

1. Open the Supabase SQL editor and run [supabase/migrations/20260327_create_drawings.sql](C:\Users\abida\OneDrive - Hauser Industries\Desktop\Github\drawing_lookup\supabase\migrations\20260327_create_drawings.sql).
2. Create the `drawings` storage bucket in the Supabase dashboard.
3. Upload a couple of PDFs whose file names match your SKUs.
4. Insert matching rows into `public.drawings`.
5. Decide how workers will authenticate in the app.
6. Test a lookup for one seeded SKU.

## Important auth note

The current migration only allows the `authenticated` role to read the table. That is the right long-term shape, but this app does not yet include Supabase login. Until we add auth, lookups against a locked-down table will fail.

You have two choices:

1. Keep the secure policy and let me add worker sign-in next.
2. Temporarily open read access for anonymous users in Supabase while you pilot internally.

## Run locally

```bash
npm install
npm run start
```

Then open Android from Expo.
