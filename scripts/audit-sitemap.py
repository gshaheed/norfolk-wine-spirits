"""Collect the public sitemap route inventory without #ordering or customer data."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json

import requests

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://norfolkwineandspirits.com"
NS = {"site": "http://www.sitemaps.org/schemas/sitemap/0.9"}


def fetch(url):
    if urlsplit(url).netloc != urlsplit(ORIGIN).netloc:
        raise ValueError("Unexpected sitemap host")
    response = requests.get(url, timeout=20)
    response.raise_for_status()
    return ElementTree.fromstring(response.content)


def read_part(url):
    try:
        part = fetch(url)
        entries = part.findall("site:url/site:loc", NS)
        return {"url": url, "paths": sorted({urlsplit(entry.text).path for entry in entries if entry.text})}
    except (requests.RequestException, ElementTree.ParseError, ValueError) as error:
        return {"url": url, "error": str(error), "paths": []}


if __name__ == "__main__":
    index = fetch(ORIGIN + "/sitemap.xml")
    urls = [el.text for el in index.findall("site:sitemap/site:loc", NS) if el.text]
    with ThreadPoolExecutor(max_workers=4) as pool:
        parts = list(pool.map(read_part, urls))
    all_paths = {path for part in parts for path in part["paths"]}
    families = Counter(path.strip("/").split("/")[0] or "/" for path in all_paths)
    evidence = {"utc": datetime.now(timezone.utc).isoformat(), "index": ORIGIN + "/sitemap.xml",
                "total": len(all_paths), "families": dict(families.most_common()), "parts": parts}
    (ROOT / "artifacts/audit/sitemap-routes.json").write_text(
        json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf8"
    )
    print(f"{len(all_paths)} route paths across {len(parts)} sitemaps. Errors: {sum('error' in part for part in parts)}")
