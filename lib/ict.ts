// "ICT" and "IP" are stored in capitals, so these don't survive the slug
// round trip exactly: the category lookup uses ilike, which ignores case.
export const ICT_CATEGORY = "ICT and data centre";

// The catalogue's six sections, in catalogue order.
export const ICT_SUBCATEGORIES = [
  "servers and storage",
  "networking and firewalls",
  "business laptops and desktops",
  "racks and rack power",
  "solar powered ICT",
  "IP cameras and projectors",
] as const;
