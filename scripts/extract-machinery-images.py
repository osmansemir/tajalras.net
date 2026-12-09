"""Extract the 60 product photos from TAJ_Farm_Machinery_Catalogue.pdf.

Usage: python3 -I scripts/extract-machinery-images.py <pdf_path> <out_dir>

The catalogue embeds 2 photos per machine (main photo first) in contents
order, after 6 cover images (4 photos plus a logo and its mask). Each pair is
written as <slug>-1.webp and <slug>-2.webp, where slug matches
generateSlug(name) in lib/utils.ts.
"""

import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

COVER_IMAGES = 6
MAX_SIDE = 1200
QUALITY = 82

# Catalogue contents order (pages 3-19).
SLUGS = [
    # Tractors and tillers
    "wheeled-tractor", "crawler-tractor", "crawler-rotary-tiller",
    "rotary-tiller", "mini-weeder",
    # Seeders and planters
    "maize-seeder", "soybean-seeder", "wheat-seeder", "peanut-seeder",
    "millet-and-vegetable-seeder", "film-mulching-seeder", "walk-behind-seeder",
    # Harvesting
    "maize-harvester", "peanut-harvester", "potato-harvester",
    # Threshing and shelling
    "multi-crop-thresher", "rice-thresher", "maize-sheller", "peanut-picker",
    "peanut-sheller", "air-screen-grain-cleaner",
    # Grain and oil processing
    "oil-press", "grain-flattening-machine", "starch-pulp-separator",
    "seed-sorting-machine", "seed-and-nut-roaster",
    # Feed and wood processing
    "chaff-cutter", "feed-pellet-machine", "biomass-pellet-machine",
    "wood-chipper",
]


def main(pdf_path: str, out_dir: str) -> None:
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(["pdfimages", "-j", pdf_path, f"{tmp}/img"], check=True)
        files = sorted(Path(tmp).glob("img-*"))[COVER_IMAGES:]
        expected = 2 * len(SLUGS)
        if len(files) != expected:
            sys.exit(f"expected {expected} product images, found {len(files)}")
        for index, path in enumerate(files):
            slug = SLUGS[index // 2]
            target = out / f"{slug}-{index % 2 + 1}.webp"
            with Image.open(path) as image:
                image = image.convert("RGB")
                image.thumbnail((MAX_SIDE, MAX_SIDE))
                image.save(target, "WEBP", quality=QUALITY, method=6)
            print(target)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
