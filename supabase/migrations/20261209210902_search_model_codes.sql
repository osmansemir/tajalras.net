-- Make model codes searchable: a product's search vector now includes the
-- codes of its models (product_models.code), weighted like the name.
--
-- Codes are indexed with punctuation turned into spaces ("AN AG-OP 200-10"
-- becomes "AN AG OP 200 10"): Postgres would otherwise read "200-10" as the
-- numbers 200 and -10, and the site's search (word prefixes split on
-- punctuation, lib/data.ts toPrefixQuery) would never match "10".
--
-- Before (baseline 20261209205820): name (A) + desc (B) only.

create or replace function public.products_tsvector_trigger()
returns trigger
language plpgsql
set search_path = ''
as $function$
BEGIN
  -- 'english' is the language dictionary. Use 'simple' if you need exact match.
  NEW.tsv :=
    setweight(to_tsvector('english', coalesce(NEW.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.desc, '')), 'B') ||
    setweight(to_tsvector('english', coalesce((
      select string_agg(regexp_replace(m.code, '[^[:alnum:]]+', ' ', 'g'), ' ')
      from public.product_models m
      where m.product_id = NEW.id
    ), '')), 'A');
  RETURN NEW;
END;
$function$;

-- When a product's models change, touch the product so the trigger above
-- rebuilds its search vector.
create function public.product_models_touch_product()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $function$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    UPDATE public.products SET id = id WHERE id = OLD.product_id;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') AND (TG_OP = 'INSERT' OR NEW.product_id IS DISTINCT FROM OLD.product_id OR NEW.code IS DISTINCT FROM OLD.code) THEN
    UPDATE public.products SET id = id WHERE id = NEW.product_id;
  END IF;
  RETURN NULL;
END;
$function$;

create trigger product_models_touch_product
  after insert or update or delete on public.product_models
  for each row execute function public.product_models_touch_product();
