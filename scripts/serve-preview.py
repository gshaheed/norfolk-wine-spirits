"""Serve the staging website on loopback and exercise observed legacy URL families."""
from io import BytesIO
import gzip
import mimetypes
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import argparse
import json
from pathlib import Path
import re
from urllib.parse import parse_qs, unquote, urlencode, urlsplit

ROOT = Path(__file__).resolve().parents[1]


def read_embedded(file):
    return json.loads((ROOT / "assets/data" / file).read_text(encoding="utf-8").split("=", 1)[1].rstrip(";\n"))


catalog = read_embedded("catalog-snapshot.js")
content = read_embedded("services.js")
redirects = {"/shop/": "/shop.html", "/cart/": "/cart.html", "/checkout/": "/checkout.html",
             "/my-account/": "/account.html", "/events/": "/tastings.html",
             "/private-tastings/": "/tastings.html#private", "/contact-us/": "/visit.html#contact",
             "/flavors/": "/flavors.html", "/tasting-profiles/": "/flavors.html",
             "/regions/": "/regions.html", "/bottlers/": "/bottlers.html",
             "/distilleries/": "/bottlers.html", "/guide/": "/guide.html"}
for path in content["pages"]:
    if path not in redirects and path != "/#newsletter":
        redirects[path] = "/info.html?" + urlencode({"page": path.strip("/")})
for term in catalog["categories"]:
    target = "/shop.html?" + urlencode({"drawer": term["slug"]})
    redirects[urlsplit(term["permalink"]).path] = target
    redirects.setdefault("/product-category/" + term["slug"] + "/", target)
for product in catalog["products"]:
    redirects[urlsplit(product["url"]).path] = "/product.html?" + urlencode({"id": product["id"]})
for event in content["events"]["past"]:
    redirects[unquote(event["path"])] = "/event.html?" + urlencode({"id": event["path"]})


class Preview(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=ROOT, **kwargs)

    def end_headers(self):
        self.send_header("X-Robots-Tag", "noindex, nofollow")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        super().end_headers()

    def send_file(self, file, is_asset):
        """Serve a file the way a production host would: text compressed with gzip, assets cacheable."""
        data = file.read_bytes()
        kind = mimetypes.guess_type(file.name)[0] or "application/octet-stream"
        if kind.startswith("text/") or kind in ("application/javascript", "text/javascript", "application/json", "image/svg+xml"):
            kind += "; charset=utf-8"
        packed = "gzip" in self.headers.get("Accept-Encoding", "") and file.suffix in (".html", ".css", ".js", ".json", ".svg", ".txt")
        if packed:
            data = gzip.compress(data, 6)
        self.send_response(200)
        self.send_header("Content-Type", kind)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "public, max-age=86400" if is_asset else "no-cache")
        if packed:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        self.end_headers()
        return BytesIO(data)

    def redirect(self, location):
        self.send_response(302)
        self.send_header("Location", location)
        self.send_header("Content-Length", "0")
        self.end_headers()
        return None

    def send_head(self):
        request = urlsplit(self.path)
        path = unquote(request.path)
        if path == "/" and "s" in parse_qs(request.query):
            query = parse_qs(request.query)["s"][0][:160]
            return self.redirect("/shop.html?" + urlencode({"q": query}))
        route = path if path.endswith("/") else path + "/"
        if route in redirects:
            return self.redirect(redirects[route])
        if path == "/":
            return self.send_file(ROOT / "index.html", False)
        is_page = re.fullmatch(r"/[a-z0-9-]+\.html", path)
        is_asset = re.fullmatch(r"/assets/[a-zA-Z0-9_./-]+\.(css|js|json|svg|woff2|jpg|png|webp)", path) and ".." not in path
        if (is_page or is_asset or path == "/robots.txt") and (ROOT / path.lstrip("/")).is_file():
            return self.send_file(ROOT / path.lstrip("/"), bool(is_asset))
        body = (ROOT / "404.html").read_bytes().replace(b"<head>", b'<head><base href="/">', 1)
        self.send_response(404)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()
        return BytesIO(body)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    print(f"Norfolk staging preview: http://127.0.0.1:{args.port}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", args.port), Preview).serve_forever()
