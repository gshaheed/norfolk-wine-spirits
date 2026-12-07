"""Create card-size derivatives (480px high, WebP q82) of every cutout in assets/img/bottles/."""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets/img/bottles"
OUT = SRC / "card"
HEIGHT = 480


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    made = 0
    for path in sorted(SRC.glob("*.webp")):
        with Image.open(path) as im:
            im.load()
            if im.height <= HEIGHT:
                im.save(OUT / path.name, "WEBP", quality=82, method=6)
            else:
                w = max(1, round(im.width * HEIGHT / im.height))
                im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB").resize((w, HEIGHT), Image.LANCZOS).save(
                    OUT / path.name, "WEBP", quality=82, method=6)
        made += 1
    print(f"wrote {made} card images to {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
