-- Fix product name typo: "Sandwitch" -> "Sandwich".
update public.products
set name = replace(name, 'Sandwitch', 'Sandwich')
where name like '%Sandwitch%';
