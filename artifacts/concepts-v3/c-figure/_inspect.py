from pathlib import Path
from PIL import Image, ImageOps

root = Path(__file__).resolve().parent
out = root / '_capture-tools'
for version, folder in [('draft', root / '_working'), ('shared', root)]:
    for file in folder.glob('shot-*.png'):
        with Image.open(file) as source:
            width, height = source.size
            if width == 1440:
                viewport = source.crop((0, 0, width, min(965, height)))
                viewport.thumbnail((1060, 760), Image.Resampling.LANCZOS)
                viewport.save(out / f'{version}-{file.stem}-top.png')
                sheet = source.copy()
                sheet.thumbnail((560, 1700), Image.Resampling.LANCZOS)
                sheet.save(out / f'{version}-{file.stem}-full.png')
            else:
                end = 844 if 'nav' in file.stem else 1100
                source.crop((0, 0, width, min(end, height))).save(out / f'{version}-{file.stem}-top.png')
                if 'nav' not in file.stem:
                    sections = [source.crop((0, y, width, min(y+1320, height))) for y in range(0, height, 1320)]
                    spread = Image.new('RGB', (width*len(sections), 1320), '#fcfcfa')
                    for index, section in enumerate(sections):
                        spread.paste(section, (index*width, 0))
                    spread.thumbnail((1320, 1000), Image.Resampling.LANCZOS)
                    spread.save(out / f'{version}-{file.stem}-full.png')
