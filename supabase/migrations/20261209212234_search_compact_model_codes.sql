-- Index model codes as compact tokens too, so a code search can match a
-- whole code instead of prefix-matching each part (lib/search.ts).
--
-- For "AN AG-OP 200-10" the product gets, with the 'simple' dictionary (no
-- stemming): anagop20010 (whole code), agop20010 (without "AN"), agop
-- (series) and 20010 (model number). The spaced form from
-- 20261209210902_search_model_codes is kept for the word search.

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
    ), '')), 'A') ||
    setweight(to_tsvector('simple', coalesce((
      select string_agg(concat_ws(' ',
        regexp_replace(lower(m.code), '[^a-z0-9]', '', 'g'),
        regexp_replace(regexp_replace(lower(m.code), '^an\s+', ''), '[^a-z0-9]', '', 'g'),
        regexp_replace(split_part(regexp_replace(lower(m.code), '^an\s+', ''), ' ', 1), '[^a-z0-9]', '', 'g'),
        regexp_replace(split_part(regexp_replace(lower(m.code), '^an\s+', ''), ' ', 2), '[^a-z0-9]', '', 'g')
      ), ' ')
      from public.product_models m
      where m.product_id = NEW.id
    ), '')), 'A');
  RETURN NEW;
END;
$function$;

-- Rebuild the search vectors of products that have models.
update public.products p
set id = id
where exists (select 1 from public.product_models m where m.product_id = p.id);
