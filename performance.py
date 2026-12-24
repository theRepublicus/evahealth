"""Fail the publication build on oversized pages or a missing fast path."""
from pathlib import Path
from gzip import compress
import re
root=Path('public')
def budget(path,limit):
    size=len(compress(path.read_bytes(),6))
    if size>limit:
        raise SystemExit(f'{path} is {size} bytes gzipped, budget {limit}')
for page in root.rglob('*.html'):
    raw=page.read_text()
    budget(page,50000 if page.parent==root else 36000)
    if 'id="location-data"' in raw or 'id="city-data"' in raw or 'id="guide-data"' in raw:
        if '"notes":' in raw: raise SystemExit(f'{page}: duplicated refresh data')
    if 'id="location-data"' in raw:
        for image in re.findall(r'<img [^>]*src="../../((?:fast|hospital-images)/[^"]+)"',raw):
            if (root/image).stat().st_size>180000: raise SystemExit(f'{image} exceeds hospital photo budget')
for name,limit in [('portrait-small.webp',45000),('portrait-large.webp',110000)]:
    if (root/'fast'/name).stat().st_size>limit: raise SystemExit(name+' exceeds portrait budget')
for f in ['index.html','finder.html','trials.html','saved.html','recommended.html','quiz.html','trial.html']:
    raw=(root/f).read_text()
    if 'data-app="./finder-app.js?v=' not in raw or 'const postalPoints=' in raw:
        raise SystemExit(f'{f}: deferred matching bundle missing')
budget(root/'finder-app.js',135000)
budget(root/'study-notes.json',16000)
print('Performance budgets passed for all generated HTML, hero photos and trial data.')
for asset in re.findall(r'href="(/fast/[^"]+)"',(root/'index.html').read_text()):
    if not (root/asset[1:]).is_file(): raise SystemExit(asset)
for thumb in (root/'hospitals').glob('*.jpg'):
    if not (root/'fast'/('thumb-'+thumb.stem+'.webp')).is_file():
        raise SystemExit(f'Missing thumbnail for {thumb}')
