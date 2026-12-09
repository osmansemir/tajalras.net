-- Seed Ségôr Collection 7 (7.01–7.08). Apply together with the deploy that
-- ships /public/images/products/segor/*, otherwise the product cards on
-- /products will point at images that don't exist yet.
-- Category/subCategory follow the existing lowercase convention.
-- The "inspired by" originals are NOT here: this repo is public. They live in
-- supabase/private/segor_collection_7_inspirations.sql (gitignored); apply it
-- by hand after this seed.

with segor as (
  select b.id as brand_id, c.id as collection_id
  from public.brands b
  join public.collections c on c.brand_id = b.id and c.slug = 'collection-7'
  where b.slug = 'segor'
),
seed (code, gender, family, short_desc, long_desc, top_n, heart_n, base_n, box_color, accent_color) as (
  values
  ('7.01', 'women', 'Floral',
   'A bright floral with pear, rose and a soft vanilla musk.',
   'Ségôr 7.01 opens on juicy pear and rose with a touch of lavender, blooms into ylang-ylang and jasmine, and settles on warm vanilla, musk and moss. Radiant and feminine, made for day-to-evening wear.',
   array['Pear','Rose','Lavender'], array['Ylang-ylang','Jasmine'], array['Vanilla','Musk','Moss'],
   '#F4F1EA', '#C9A64B'),

  ('7.02', 'unisex', 'Woody Ambery Floral',
   'Saffron, jasmine and ambergris in a glowing, airy amber.',
   'Ségôr 7.02 pairs luminous jasmine with saffron over dry cedarwood and a long ambergris trail. Sweet, airy and unmistakable, a signature scent for anyone.',
   array['Jasmine','Saffron'], array['Cedarwood'], array['Ambergris'],
   '#9E2A2F', '#E8C77E'),

  ('7.03', 'men', 'Spicy Ambery',
   'Warm spice and sweet chestnut with a smooth vanilla base.',
   'Ségôr 7.03 starts with cardamom, pink pepper and violet leaf, moves through aromatic sage, and finishes on candied chestnut and vanilla. Cosy, confident and great for evenings.',
   array['Cardamom','Pink pepper','Violet leaf'], array['Sage','Lavender'], array['Chestnut','Vanilla'],
   '#2B2B2D', '#D9714E'),

  ('7.04', 'women', 'Floral Fruity',
   'Lychee and Damask rose wrapped in soft musk.',
   'Ségôr 7.04 opens with sparkling lychee, rhubarb and bergamot, reveals a heart of Damask rose and nutmeg, and dries down to cashmeran, musk and vetiver. Romantic, fresh and elegant.',
   array['Lychee','Rhubarb','Bergamot'], array['Damask rose','Nutmeg'], array['Cashmeran','Musk','Vetiver'],
   '#ECD9D9', '#B9B9BD'),

  ('7.05', 'women', 'Gourmand',
   'Juicy strawberry and white flowers over coffee and vanilla.',
   'Ségôr 7.05 is a playful gourmand: ripe strawberry on top, a heart of white flowers and jasmine, and a rich base of vanilla and dark coffee. Sweet, bold and made for nights out.',
   array['Strawberry'], array['White flowers','Jasmine'], array['Vanilla','Coffee'],
   '#2A2A2C', '#EBC3AE'),

  ('7.06', 'women', 'Floral Ambery',
   'Neroli and orange blossom on a warm amber-musk trail.',
   'Ségôr 7.06 opens with bergamot, tangerine and pear, blossoms into neroli, orange flower and jasmine sambac, and rests on amber, benzoin, vanilla and white musk. Modern, luminous and soft.',
   array['Bergamot','Tangerine','Pear'], array['Neroli','Orange blossom','Jasmine sambac'], array['Amber','Benzoin','Vanilla','White musk'],
   '#EAB4C6', '#2F2F33'),

  ('7.07', 'unisex', 'Gourmand Spicy',
   'Boozy cognac, cinnamon and praline on smooth woods.',
   'Ségôr 7.07 opens with a warm cognac accord, deepens with oak and cinnamon, and melts into tonka, sandalwood, praline and vanilla. Rich and addictive, perfect for cooler evenings.',
   array['Cognac'], array['Oak','Cinnamon'], array['Tonka bean','Sandalwood','Praline','Vanilla'],
   '#1F1F21', '#C9A13B'),

  ('7.08', 'men', 'Aromatic Fresh',
   'Peppery bergamot and lavender over clean ambroxan woods.',
   'Ségôr 7.08 bursts with Sichuan pepper and bergamot, runs through lavender and geranium, and finishes on vetiver, patchouli and ambroxan. Fresh, powerful and easy to wear every day.',
   array['Sichuan pepper','Bergamot'], array['Lavender','Geranium'], array['Vetiver','Patchouli','Ambroxan'],
   '#2C3140', '#F2F2F2')
),
ins as (
  insert into public.products (name, "desc", short_desc, category, "subCategory", img, featured, brand_id, collection_id)
  select 'Ségôr ' || s.code, s.long_desc, s.short_desc, 'fragrances', s.gender,
         '/images/products/segor/segor-' || replace(s.code, '.', '-') || '.webp',
         false, g.brand_id, g.collection_id
  from seed s cross join segor g
  order by s.code
  returning id, name
),
det as (
  insert into public.perfume_details
    (product_id, code, gender, concentration, scent_family, top_notes, heart_notes, base_notes, box_color, accent_color)
  select i.id, s.code, s.gender::public.perfume_gender, 'Eau de Parfum', s.family,
         s.top_n, s.heart_n, s.base_n, s.box_color, s.accent_color
  from ins i join seed s on i.name = 'Ségôr ' || s.code
  returning product_id
)
insert into public.product_variants (product_id, size_ml, sku, is_default)
select i.id, 50, 'SEGOR-' || replace(s.code, '.', '') || '-50', true
from ins i join seed s on i.name = 'Ségôr ' || s.code;
