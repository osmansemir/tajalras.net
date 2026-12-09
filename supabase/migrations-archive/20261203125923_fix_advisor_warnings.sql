-- Fix two Supabase advisor warnings.

-- 1. Security (0011_function_search_path_mutable): pin the trigger function's
--    search_path. Its body only calls pg_catalog functions (to_tsvector,
--    setweight, coalesce), which always resolve, so an empty path is safe.
alter function public.products_tsvector_trigger() set search_path = '';

-- 2. Performance (0009_duplicate_index): products_id_key (UNIQUE (id))
--    duplicates products_pkey. The three product_id foreign keys are bound to
--    products_id_key, so re-create them (binding to products_pkey) around the
--    drop. Runs in one transaction.
alter table public.perfume_details      drop constraint perfume_details_product_id_fkey;
alter table public.perfume_inspirations drop constraint perfume_inspirations_product_id_fkey;
alter table public.product_variants     drop constraint product_variants_product_id_fkey;

alter table public.products drop constraint products_id_key;

alter table public.perfume_details
  add constraint perfume_details_product_id_fkey
  foreign key (product_id) references public.products(id) on delete cascade;
alter table public.perfume_inspirations
  add constraint perfume_inspirations_product_id_fkey
  foreign key (product_id) references public.products(id) on delete cascade;
alter table public.product_variants
  add constraint product_variants_product_id_fkey
  foreign key (product_id) references public.products(id) on delete cascade;
