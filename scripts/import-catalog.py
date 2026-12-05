"""Build a bounded, dated snapshot from anonymous merchant catalog GETs."""
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from html import unescape
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from bs4 import BeautifulSoup
from PIL import Image
import requests

BASE = "https://norfolkwineandspirits.com"
API = BASE + "/wp-json/wc/store/v1"
ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "assets/data"
LOCAL_IMAGES = ROOT / "assets/img/products"
ALIASES = [
    "macallan-diamonds", "gm-speymalt-19", "new-riff-17918", "staglin-salus",
    "clauzots-graves-blanc", "kados-grillo", "borgogno-no-name", "medusa-archaism",
    "stoneface-frostwork", "zero-gravity-evergreen", "lawsons-mad-river-maple",
]


def get(path, **params):
    response = requests.get(API + path, params=params, timeout=22)
    response.raise_for_status()
    return response


def plain(markup):
    return " ".join(BeautifulSoup(markup or "", "html.parser").stripped_strings)


def normalize(text):
    return unescape(text or "").replace("�", "–")


def download_image(product, alias):
    if alias:
        lookup = {"clauzots-graves-blanc": "clauzots", "kados-grillo": "kados"}
        optimized = LOCAL_IMAGES / (lookup.get(alias, alias) + ".webp")
        if optimized.is_file():
            return optimized.relative_to(ROOT).as_posix()
        for path in LOCAL_IMAGES.glob(lookup.get(alias, alias) + ".*"):
            return path.relative_to(ROOT).as_posix()
    img = next(iter(product.get("images", [])), {})
    url = img.get("thumbnail") or img.get("src")
    if not url or urlsplit(url).hostname != urlsplit(BASE).hostname:
        return None
    try:
        response = requests.get(url, timeout=12)
        response.raise_for_status()
        with Image.open(BytesIO(response.content)) as source:
            photo = source.convert("RGBA")
            photo.thumbnail((720, 720))
            filename = f"{product['id']}.webp"
            photo.save(LOCAL_IMAGES / filename, quality=83, method=4)
            return f"assets/img/products/{filename}"
    except (requests.RequestException, OSError):
        return None


def department(slugs):
    return next((key for key in ("whisky", "wine", "beer") if key in slugs), "spirits")


def make_record(product, alias):
    name = normalize(product["name"])
    published = [c["slug"] for c in product["categories"]]
    kind = department(published)
    tag_names = [normalize(t["name"]) for t in product["tags"]]
    facts = {}
    for attribute in product["attributes"]:
        values = ", ".join(normalize(term["name"]) for term in attribute.get("terms", []))
        if values:
            facts[attribute["name"]] = values
    def fact(*labels):
        return next((value for key, value in facts.items() if key.casefold() in labels), None)
    details = normalize(plain(product.get("description")))
    filtered = name + " " + " ".join(tag_names) + " " + details
    styles = [label for label, pattern in {
        "Single barrel": r"single[- ]barrel",
        "Cask strength": r"cask strength",
        "Non-chill filtered": r"(non|un)[- ]?chill[- ]?filter",
        "Natural color": r"natural colo[u]?r",
        "Sherry cask": r"sherry (?:oak )?cask",
        "Bourbon cask": r"bourbon cask",
        "Peated": r"(?<!un)peated",
    }.items() if re.search(pattern, filtered, re.I)]
    def match(pattern):
        result = re.search(pattern, name, re.I)
        return result.group(1) if result else None
    size = fact("volume", "size") or match(r"\b(\d+(?:\.\d+)?\s*(?:fl\s*oz|ml|cl|l))\b")
    origin = fact("country", "country of origin")
    region = fact("region", "region of origin")
    maker = fact("distillery/brand", "brand", "distillery", "producer", "brewery")
    retained_facts = {
        "gm-speymalt-19": ("Macallan", "Scotland", "Speyside"),
        "new-riff-17918": ("New Riff", "United States", "Kentucky"),
        "macallan-diamonds": ("The Macallan", "Scotland", "Speyside"),
    }
    if alias in retained_facts:
        maker, origin, region = retained_facts[alias]
    docker = ["scotch", "bourbon", "rye", "irish", "japanese", "wine-red", "wine-white", "craft-beer", "agave", "gin", "rum", "brandy", "vodka"]
    sub = ["scotch-whisky","bourbon","rye","irish-whiskey","japanese-whisky","red-wine","white-wine","craft-beer","tequila-agave","gin","rum-cane-sugar","brandy","vodka"]
    drawer = next((key for key, slug in zip(docker, sub) if slug in published), kind)
    if alias == "new-riff-17918":
        drawer = "bourbon"
    prices = product["prices"]
    price = int(prices["price"]) / (10 ** prices["currency_minor_unit"]) if prices["price"] else None
    regular = int(prices["regular_price"]) / (10 ** prices["currency_minor_unit"]) if prices["regular_price"] else price
    return {
        "id": alias or str(product["id"]), "wooId": product["id"], "url": product["permalink"],
        "name": name, "category": kind, "drawer": drawer, "categories": published, "tags": tag_names,
        "price": price, "wasPrice": regular if price is not None and regular and regular > price else None,
        "stock": "in" if product["is_in_stock"] and product["is_purchasable"] and not product["is_on_backorder"] else "out",
        "img": download_image(product, alias),
        "imageSource": next((i.get("src") for i in product["images"]), None),
        "style": styles, "origin": origin, "maker": maker, "region": region, "size": size,
        "age": match(r"\b(\d+)\s*(?:years?\b|yo\b)"),
        "abv": fact("abv", "alcohol by volume") or match(r"(\d+(?:\.\d+)?\s*%)\s*ABV"),
        "pick": alias in ("new-riff-17918", "gm-speymalt-19") or bool(re.search(r"selected by norfolk|norfolk wine & spirits exclusive", name, re.I)),
        "exclusive": bool(re.search(r"norfolk wine & spirits exclusive", name, re.I)),
        "independent": bool(re.search(r"independent bottl|gordon & macphail|signatory vintage", name, re.I)),
        "description": details[:2400], "facts": facts,
    }


def main():
    tier_one = get("/products/categories", per_page=100)
    pages = int(tier_one.headers["X-WP-TotalPages"])
    taxonomy = tier_one.json()
    for page in range(2, pages + 1):
        taxonomy += get("/products/categories", per_page=100, page=page).json()
    map_by_slug = {category["slug"]: category["id"] for category in taxonomy}
    baseline = json.loads((ROOT / "artifacts/audit/public-stack.json").read_text(encoding="utf8"))
    urls = [item["href"] for item in baseline[0]["products"][:11]]
    jobs = [({"slug": url.rstrip("/").split("/")[-1]}, alias) for url, alias in zip(urls, ALIASES)]
    samples = {"scotch-whisky": 12, "american-whiskey": 6, "irish-whiskey": 4, "japanese-whisky": 4, "red-wine": 4, "white-wine": 4,
               "sparkling-wine": 4, "craft-beer": 4, "hard-cider": 3, "gin": 4, "rum-cane-sugar": 4, "tequila-agave": 4, "brandy": 4, "vodka": 4}
    jobs += [({"category": map_by_slug[slug], "per_page": count, "stock_status": "instock", "orderby": "popularity"}, None)
             for slug, count in samples.items() if slug in map_by_slug]
    def pull(job):
        params, alias = job
        result = get("/products", **params).json()
        print(alias or params, len(result), flush=True)
        return [(p, alias) for p in result]
    with ThreadPoolExecutor(max_workers=4) as pool:
        product_groups = list(pool.map(pull, jobs))
        unique = {}
        for group in product_groups:
            for product, alias in group:
                unique.setdefault(product["id"], (product, alias))
        records = list(pool.map(lambda row: make_record(*row), unique.values()))
    data = {
        "capturedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "products": records,
        "categories": [{k: term[k] for k in ("id", "name", "slug", "parent", "count", "permalink")} for term in taxonomy],
    }
    OUTPUT.mkdir(parents=True, exist_ok=True)
    (OUTPUT / "catalog-snapshot.js").write_text("window.NORFOLK_SNAPSHOT = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf8")
    print("Products", len(records), "Categories", len(taxonomy), "Images", sum(bool(p["img"]) for p in records))


if __name__ == "__main__":
    main()
