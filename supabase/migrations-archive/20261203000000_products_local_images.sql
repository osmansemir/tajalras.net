-- Move product images from Cloudinary to local files served from /public.
-- Rows are matched by the Cloudinary public_id contained in the old URL.
update public.products set img = '/images/products/abu-walad.webp'         where img like '%abu_walad_ys5nqa%';
update public.products set img = '/images/products/hauser-pens.webp'       where img like '%hauser_pens_lou2dc%';
update public.products set img = '/images/products/milo-sardine.webp'      where img like '%milo_sardine_j7jykx%';
update public.products set img = '/images/products/west-soap.webp'         where img like '%west_soap_gla3mz%';
update public.products set img = '/images/products/corrugated-steel.webp'  where img like '%corrugated_steel_ymmghn%';
update public.products set img = '/images/products/construction-steel.webp' where img like '%construction_steel_qfmsd7%';
update public.products set img = '/images/products/palmolive-soap.webp'    where img like '%palmolive_soap_bgeahj%';
update public.products set img = '/images/products/safa-tomato-paste.webp' where img like '%safa_tomatopaste_kjxvip%';
update public.products set img = '/images/products/gazelle-soap.webp'      where img like '%gazelle_soap_eoeclj%';
update public.products set img = '/images/products/saba-detergent.webp'    where img like '%saba_detergent_ukb63t%';
