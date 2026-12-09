"""Build the farm machinery seed migration from supabase/seed-data/farm-machinery.json.

Usage:
  python3 -I scripts/build-machinery-seed.py <seed.json> <out.sql> [catalogue.pdf]

With the catalogue PDF, every description, feature, spec, model row and model
table header is first checked against the PDF's own text (needs pdftotext),
so a typo in the JSON stops the build. The "IZAN" typo in the catalogue's
Film Mulching Seeder text is corrected to "AN" before comparing.

In the JSON a model's values line up with the machine's "columns"; a "-"
(an empty cell in the catalogue) is left out of the stored attrs.
"""

import json
import re
import subprocess
import sys
import unicodedata

CATEGORY = "farm and food machinery"
SUBCATEGORIES = [
    "tractors and tillers",
    "seeders and planters",
    "harvesting",
    "threshing and shelling",
    "grain and oil processing",
    "feed and wood processing",
]
CODE_RE = re.compile(r"^AN AG-[A-Z]+ [0-9]+-[0-9A-Z.]+$")
SMALL_WORDS = {"and", "or", "of", "the", "for", "in", "on", "with", "a", "an", "to"}


def generate_slug(title: str) -> str:
    """Same as generateSlug in lib/utils.ts."""
    s = unicodedata.normalize("NFD", title)
    s = "".join(c for c in s if not unicodedata.combining(c)).lower().strip()
    s = s.replace(".", "-")
    s = re.sub(r"[^\w\s-]", "", s)
    s = re.sub(r"\s+", "-", s)
    return re.sub(r"-+", "-", s)


def title_case(text: str) -> str:
    """Same as titleCase in lib/utils.ts for these names."""
    s = re.sub(r"(^|[^\w'’])(\w)", lambda m: m.group(1) + m.group(2).upper(), text)
    return re.sub(
        r"(\s)(And|Or|Of|The|For|In|On|With|A|An|To)(?=\s|$)",
        lambda m: m.group(1) + m.group(2).lower(),
        s,
    )


def squash(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def pdf_text(pdf: str, layout: bool) -> str:
    args = ["pdftotext", "-f", "3", "-l", "19"] + (["-layout"] if layout else []) + [pdf, "-"]
    out = subprocess.run(args, check=True, capture_output=True, text=True).stdout
    return out.replace("IZAN AG-FS", "AN AG-FS")


def check_against_pdf(machines: list, pdf: str) -> list[str]:
    # Prose: join hyphenated line breaks, then collapse whitespace.
    prose = squash(pdf_text(pdf, layout=False).replace("-\n", "-"))
    # Tables: each model row is one line in the layout text.
    rows = {squash(line) for line in pdf_text(pdf, layout=True).splitlines()}
    # pdftotext drops the hyphen when a hyphenated word wraps
    # ("single-\ncylinder" becomes "singlecylinder"), so also compare with
    # hyphens ignored.
    unhyphenated = prose.replace("-", "")
    errors = []

    def in_prose(text: str) -> bool:
        text = squash(text)
        return text in prose or text.replace("-", "") in unhyphenated

    def need(found: bool, what: str) -> None:
        if not found:
            errors.append(what)

    for m in machines:
        need(in_prose(title_case(m["name"])), f"{m['slug']}: heading {title_case(m['name'])!r}")
        need(in_prose(m["desc"]), f"{m['slug']}: desc")
        for f in m["features"]:
            need(in_prose(f), f"{m['slug']}: feature {f!r}")
        for label, value in m["specs"]:
            need(in_prose(f"{label} {value}") or (in_prose(label) and in_prose(value)),
                 f"{m['slug']}: spec {label!r} = {value!r}")
        need(squash(" ".join(["Model", "Version", *m["columns"]])) in rows,
             f"{m['slug']}: model table header {m['columns']}")
        for code, version, values in m["models"]:
            need(squash(" ".join([code, version, *values])) in rows,
                 f"{m['slug']}: model row {code}")
    return errors


def check_shape(machines: list) -> list[str]:
    errors = []
    codes = set()
    for m in machines:
        slug = m["slug"]
        if generate_slug(m["name"]) != slug:
            errors.append(f"{slug}: slug does not match generateSlug(name)")
        if m["name"] != m["name"].lower():
            errors.append(f"{slug}: name must be lowercase")
        if m["sub"] not in SUBCATEGORIES:
            errors.append(f"{slug}: unknown sub-category {m['sub']!r}")
        if not 0 < len(m["short"]) <= 90:
            errors.append(f"{slug}: short_desc is {len(m['short'])} characters (max 90)")
        if len(m["features"]) != 3:
            errors.append(f"{slug}: expected 3 features")
        for code, _version, values in m["models"]:
            if not CODE_RE.match(code):
                errors.append(f"{slug}: bad model code {code!r}")
            if code in codes:
                errors.append(f"{slug}: duplicate model code {code!r}")
            codes.add(code)
            if len(values) != len(m["columns"]):
                errors.append(f"{slug}: {code} has {len(values)} values for {len(m['columns'])} columns")
    return errors


def sql_literal(value) -> str:
    text = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    if "$seed$" in text:
        sys.exit("seed data contains the dollar-quote tag")
    return f"$seed${text}$seed$::jsonb"


def build_sql(machines: list) -> str:
    rows = []
    for m in machines:
        rows.append({
            "name": m["name"],
            "sub": m["sub"],
            "short": m["short"],
            "desc": m["desc"],
            "features": m["features"],
            "img": f"/images/products/machinery/{m['slug']}-1.webp",
            "images": [
                {"src": f"/images/products/machinery/{m['slug']}-{n}.webp",
                 "alt": f"{title_case(m['name'])} — photo {n}"}
                for n in (1, 2)
            ],
            "specs": [{"label": label, "value": value} for label, value in m["specs"]],
            "models": [
                {
                    "code": code,
                    "version": version,
                    "attrs": [
                        {"label": label, "value": value}
                        for label, value in zip(m["columns"], values)
                        if value != "-"
                    ],
                }
                for code, version, values in m["models"]
            ],
        })

    return f"""-- Farm and food machinery: the 30 machines from TAJ_Farm_Machinery_Catalogue.pdf.
-- GENERATED by scripts/build-machinery-seed.py from
-- supabase/seed-data/farm-machinery.json — edit the JSON and rebuild.
-- Photos: public/images/products/machinery/<slug>-1.webp and -2.webp.

do $$
declare
  m jsonb;
  new_id bigint;
begin
  if exists (select 1 from public.products where category = '{CATEGORY}') then
    raise exception 'farm and food machinery products already exist';
  end if;

  for m in select * from jsonb_array_elements({sql_literal(rows)})
  loop
    insert into public.products
      (name, "desc", short_desc, category, "subCategory", img, featured, features)
    values (
      m->>'name', m->>'desc', m->>'short', '{CATEGORY}', m->>'sub', m->>'img', false,
      array(select jsonb_array_elements_text(m->'features'))
    )
    returning id into new_id;

    insert into public.product_images (product_id, src, alt, sort_order)
    select new_id, e->>'src', e->>'alt', n
    from jsonb_array_elements(m->'images') with ordinality as t(e, n);

    insert into public.product_specs (product_id, label, value, sort_order)
    select new_id, e->>'label', e->>'value', n
    from jsonb_array_elements(m->'specs') with ordinality as t(e, n);

    insert into public.product_models (product_id, code, version, attrs, sort_order)
    select new_id, e->>'code', e->>'version', e->'attrs', n
    from jsonb_array_elements(m->'models') with ordinality as t(e, n);
  end loop;
end
$$;
"""


def main() -> None:
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    with open(sys.argv[1], encoding="utf-8") as f:
        machines = json.load(f)
    errors = check_shape(machines)
    if len(sys.argv) == 4:
        errors += check_against_pdf(machines, sys.argv[3])
    if errors:
        sys.exit("Seed data problems:\n  " + "\n  ".join(errors))
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write(build_sql(machines))
    models = sum(len(m["models"]) for m in machines)
    print(f"ok: {len(machines)} machines, {2 * len(machines)} images, {models} models -> {sys.argv[2]}")


if __name__ == "__main__":
    main()
