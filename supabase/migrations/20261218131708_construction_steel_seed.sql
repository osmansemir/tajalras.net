-- Construction materials: 9 steel products, plus a tidy-up of the two existing
-- products in the category.
-- Product names follow a steel trader's public range; all wording and specs are
-- our own, as typical market ranges for a quote request.
-- Images: public/images/products/construction/<file>.webp (one per product).
--
-- Subcategories: semi-finished steel, long products, flat products,
-- pipes and tubes. The old "metals" subcategory is emptied:
--   #8 becomes "Corrugated Sheets" (flat products) with new wording and specs.
--   #9 "construction steel" moves to long products, otherwise unchanged.

do $$
declare
  m jsonb;
  new_id bigint;
  indicative constant text := ' Specifications are indicative. Confirm grade and sizes in your quote.';
begin
  if exists (
    select 1 from public.products
    where category = 'construction materials'
      and name in ('Steel Billets', 'Steel Slabs', 'Reinforcing Steel Bars (Rebars)',
                   'Steel Wire Rods', 'Steel Channels', 'Steel Angles',
                   'Structural Steel Sections', 'Steel Plates', 'Steel Spiral Pipes')
  ) then
    raise exception 'Construction steel products already exist';
  end if;

  for m in select * from jsonb_array_elements($seed$[
    {"name": "Steel Billets", "sub": "semi-finished steel",
     "short": "Square-section semi-finished steel for rolling into rebar, wire rod and light sections.",
     "desc": "Continuously cast steel billets with a square cross-section, supplied to rolling mills that make rebar, wire rod, merchant bars and light sections.",
     "img": "/images/products/construction/steel-billets.webp",
     "specs": [{"label": "Grades", "value": "3SP and 5SP (GOST 380), Q235, Q275"},
               {"label": "Cross-section", "value": "100 x 100 to 200 x 200 mm"},
               {"label": "Length", "value": "6 to 12 m"},
               {"label": "Typical uses", "value": "Rebar, wire rod and section rolling"}]},
    {"name": "Steel Slabs", "sub": "semi-finished steel",
     "short": "Thick rectangular semi-finished steel for rolling into plate, coil and strip.",
     "desc": "Continuously cast rectangular slabs supplied to plate and strip mills for hot rolling into plate, hot-rolled coil and strip.",
     "img": "/images/products/construction/steel-slabs.webp",
     "specs": [{"label": "Grades", "value": "SS400, Q235B, S235 and S355 (EN 10025), ASTM A36"},
               {"label": "Thickness", "value": "150 to 250 mm"},
               {"label": "Width", "value": "900 to 2,100 mm"},
               {"label": "Length", "value": "6 to 12 m"}]},
    {"name": "Reinforcing Steel Bars (Rebars)", "sub": "long products",
     "short": "Ribbed steel bars that give concrete its tensile strength in foundations, slabs, columns and beams.",
     "desc": "Hot-rolled ribbed bars that grip the surrounding concrete, for reinforced concrete work from houses to bridges. Supplied in straight lengths, and in coils for smaller diameters.",
     "img": "/images/products/construction/rebars.webp",
     "specs": [{"label": "Standards", "value": "BS 4449, ASTM A615, EN 10080"},
               {"label": "Grades", "value": "B500B, Grade 60 (420 MPa), Grade 40"},
               {"label": "Diameters", "value": "8 to 40 mm"},
               {"label": "Length", "value": "12 m standard"}]},
    {"name": "Steel Wire Rods", "sub": "long products",
     "short": "Hot-rolled steel rod in coils, drawn into wire, mesh, nails and fasteners.",
     "desc": "Hot-rolled round rod delivered in coils, used by wire drawers and fabricators to make wire, welded mesh, nails, fasteners and binding wire.",
     "img": "/images/products/construction/steel-wire-rods.webp",
     "specs": [{"label": "Grades", "value": "Low-carbon SAE 1006 to 1018, mesh quality"},
               {"label": "Diameter", "value": "5.5 to 14 mm"},
               {"label": "Coil weight", "value": "1.5 to 2.5 t"},
               {"label": "Typical uses", "value": "Wire drawing, mesh, nails, fasteners"}]},
    {"name": "Steel Channels", "sub": "long products",
     "short": "U-shaped hot-rolled sections for frames, purlins, supports and vehicle chassis.",
     "desc": "Hot-rolled channels with a U-shaped profile, used for building frames, purlins, equipment supports, stair stringers and vehicle chassis.",
     "img": "/images/products/construction/steel-channels.webp",
     "specs": [{"label": "Profiles", "value": "UPN, UPE, ASTM C channels"},
               {"label": "Grades", "value": "S235JR, S275JR, S355JR (EN 10025), ASTM A36"},
               {"label": "Web height", "value": "50 to 400 mm"},
               {"label": "Length", "value": "6 or 12 m"}]},
    {"name": "Steel Angles", "sub": "long products",
     "short": "L-shaped bars for frames, bracing, towers and brackets.",
     "desc": "Hot-rolled angle bars with an L-shaped profile, with equal or unequal legs, for steel frames, bracing, transmission towers, brackets and general fabrication.",
     "img": "/images/products/construction/steel-angles.webp",
     "specs": [{"label": "Types", "value": "Equal and unequal leg"},
               {"label": "Grades", "value": "S235JR, S275JR, S355JR (EN 10025), ASTM A36"},
               {"label": "Size range", "value": "20 x 20 to 200 x 200 mm, 3 to 20 mm thick"},
               {"label": "Length", "value": "6 or 12 m"}]},
    {"name": "Structural Steel Sections", "sub": "long products",
     "short": "I-beams, H-beams and columns for building frames, bridges and industrial structures.",
     "desc": "Hot-rolled I and H sections that carry the main loads in steel-framed buildings, warehouses, bridges and industrial plants.",
     "img": "/images/products/construction/structural-steel-sections.webp",
     "specs": [{"label": "Profiles", "value": "IPE, HEA, HEB, UB and UC, ASTM W shapes"},
               {"label": "Grades", "value": "S235JR, S275JR, S355JR (EN 10025), ASTM A36, A992"},
               {"label": "Depth", "value": "80 to 1,000 mm"},
               {"label": "Length", "value": "6 or 12 m"}]},
    {"name": "Steel Plates", "sub": "flat products",
     "short": "Hot-rolled steel plate for structural fabrication, tanks, shipbuilding and heavy equipment.",
     "desc": "Hot-rolled plate for fabricated structures, storage tanks, shipbuilding, machinery bases and heavy equipment. Cut-to-size plate is available on request.",
     "img": "/images/products/construction/steel-plates.webp",
     "specs": [{"label": "Grades", "value": "ASTM A36, A572 Grade 50, S235 to S355 (EN 10025), SS400"},
               {"label": "Thickness", "value": "6 to 100 mm"},
               {"label": "Width", "value": "1,250 to 3,000 mm"},
               {"label": "Length", "value": "6 to 12 m"}]},
    {"name": "Steel Spiral Pipes", "sub": "pipes and tubes",
     "short": "Large-diameter spiral-welded pipe for water lines, piling and drainage.",
     "desc": "Pipe made by welding steel strip in a spiral, which allows large diameters. Used for water and wastewater lines, foundation piling, culverts and low-pressure oil and gas lines. Supplied bare or coated.",
     "img": "/images/products/construction/steel-spiral-pipes.webp",
     "specs": [{"label": "Standards", "value": "API 5L, ASTM A252, AWWA C200"},
               {"label": "Outside diameter", "value": "219 to 2,540 mm"},
               {"label": "Wall thickness", "value": "5 to 25 mm"},
               {"label": "Coatings", "value": "Bare, 3LPE, FBE, epoxy lining"}]}
  ]$seed$::jsonb)
  loop
    insert into public.products
      (name, "desc", short_desc, category, "subCategory", img, featured)
    values (m->>'name', (m->>'desc') || indicative, m->>'short',
            'construction materials', m->>'sub', m->>'img', false)
    returning id into new_id;

    insert into public.product_specs (product_id, label, value, sort_order)
    select new_id, e->>'label', e->>'value', n
    from jsonb_array_elements(m->'specs') with ordinality as t(e, n);
  end loop;

  -- #8: rename, rewrite and give it specs.
  update public.products set
    name = 'Corrugated Sheets',
    "subCategory" = 'flat products',
    short_desc = 'Lightweight profiled sheets for roofs and walls, in a range of colours.',
    "desc" = 'Profiled metal sheets for the roofs and walls of houses, warehouses and farm buildings. They are light to handle, quick to fix and come in several colours.' || indicative,
    img = '/images/products/construction/corrugated-sheets.webp'
  where id = 8 and category = 'construction materials';
  if not found then
    raise exception 'Product 8 (corrugated sheets) not found in construction materials';
  end if;

  delete from public.product_specs where product_id = 8;
  insert into public.product_specs (product_id, label, value, sort_order) values
    (8, 'Material', 'Galvanised steel or aluminium', 1),
    (8, 'Profiles', 'Corrugated and trapezoidal', 2),
    (8, 'Thickness', '0.3 to 0.7 mm', 3),
    (8, 'Finish', 'Plain galvanised or pre-painted', 4);

  -- #9: move only.
  update public.products set "subCategory" = 'long products'
  where id = 9 and category = 'construction materials';
  if not found then
    raise exception 'Product 9 (construction steel) not found in construction materials';
  end if;
end
$$;
