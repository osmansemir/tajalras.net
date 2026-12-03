-- Fix category name spelling and casing (all stored lowercase; the UI title-cases them).
update public.products set category = 'stationery' where category = 'Stationary';
update public.products set category = 'foodstuffs' where category = 'food stuff';
