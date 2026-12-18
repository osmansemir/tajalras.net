-- Remove the old generic "construction steel" product (#9). The steel products
-- seeded in construction_steel_seed replace it. It has no specs, models,
-- images or variants.

do $$
begin
  delete from public.products
  where id = 9 and name = 'construction steel';
  if not found then
    raise exception 'Product 9 (construction steel) not found';
  end if;
end
$$;
