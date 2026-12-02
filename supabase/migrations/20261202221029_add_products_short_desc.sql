-- Short, hand-written descriptions shown on product cards.
-- The full description stays in "desc" for the product detail page.
alter table public.products add column if not exists short_desc text;

update public.products set short_desc = 'Medicated soap for effective cleansing and skin care.' where id = 4;
update public.products set short_desc = 'Smooth-writing pens with the Acu-Flow ink system.' where id = 5;
update public.products set short_desc = 'Ready-to-eat spiced sardines in vegetable oil.' where id = 6;
update public.products set short_desc = 'Sandwich biscuits in vanilla, chocolate and strawberry.' where id = 7;
update public.products set short_desc = 'Lightweight, durable roofing sheets in multiple colors.' where id = 8;
update public.products set short_desc = 'Structural steel, rebar and light-gauge steel for building.' where id = 9;
update public.products set short_desc = 'Moisturizing soap with natural aloe and olive oil.' where id = 10;
update public.products set short_desc = 'Rich, thick tomato paste (28–30% brix) for food production.' where id = 11;
update public.products set short_desc = 'Gentle, refreshing soap with a rich lather.' where id = 12;
update public.products set short_desc = 'High-foam laundry powder with a lavender scent.' where id = 13;
