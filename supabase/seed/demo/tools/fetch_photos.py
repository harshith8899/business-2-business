"""Find and download free-licence listing photos from Wikimedia Commons.

  python -I fetch_photos.py search <queries.json> <out_dir>
      queries.json = {"<listing key>": "<search text>" | "Category:<Commons category>", ...}
      Downloads up to 12 licence-filtered candidates per key into
      <out_dir>/<key>/NN.jpg plus <out_dir>/<key>/candidates.json, and a
      contact sheet <out_dir>/_sheets/<key>.jpg for visual picking.

  python -I fetch_photos.py download <picks.json> <photos_dir>
      picks.json = {"<listing key>": ["File:Some image.jpg", ...], ...}
      Downloads each pick (max 1280 px wide, JPEG q85, well under the
      bucket's 5 MB limit) to <photos_dir>/<key>-<n>.jpg and writes
      <photos_dir>/credits.json + CREDITS.md (author, licence, source URL).

Only CC0 / public domain / CC BY / CC BY-SA images are accepted.
"""
import io
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image, ImageDraw

API = 'https://commons.wikimedia.org/w/api.php'
UA = 'b2b-marketplace-demo-seed/1.0 (one-off demo data script)'
ALLOWED = re.compile(r'^(cc0|public domain|pd|cc by(-sa)? ?[0-9.]*)', re.I)


def get(url, binary=False):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
                return data if binary else json.loads(data)
        except Exception as exc:  # noqa: BLE001 - retry on any network error
            if attempt == 3:
                raise
            time.sleep(2 + attempt * 3)
            print('  retry', exc, file=sys.stderr)


def strip_html(text):
    return re.sub(r'<[^>]+>', '', text or '').strip()


def image_info(params):
    base = {
        'action': 'query', 'format': 'json', 'prop': 'imageinfo',
        'iiprop': 'url|extmetadata|size|mime', 'iiurlwidth': '1280',
    }
    base.update(params)
    data = get(API + '?' + urllib.parse.urlencode(base))
    pages = (data.get('query') or {}).get('pages') or {}
    out = []
    for page in sorted(pages.values(), key=lambda p: p.get('index', 0)):
        info = (page.get('imageinfo') or [None])[0]
        if not info:
            continue
        meta = info.get('extmetadata') or {}
        licence = strip_html((meta.get('LicenseShortName') or {}).get('value'))
        out.append({
            'title': page['title'],
            'mime': info.get('mime'),
            'width': info.get('width'), 'height': info.get('height'),
            'thumb': info.get('thumburl') or info.get('url'),
            'source': info.get('descriptionurl'),
            'licence': licence,
            'licence_url': (meta.get('LicenseUrl') or {}).get('value'),
            'author': strip_html((meta.get('Artist') or {}).get('value'))[:200],
            'description': strip_html((meta.get('ImageDescription') or {}).get('value'))[:300],
        })
    return out


def acceptable(c):
    return (
        c['mime'] in ('image/jpeg', 'image/png')
        and (c['width'] or 0) >= 900 and (c['height'] or 0) >= 600
        and ALLOWED.match(c['licence'] or '')
    )


def to_jpeg(raw):
    img = Image.open(io.BytesIO(raw)).convert('RGB')
    if img.width > 1280:
        img = img.resize((1280, round(img.height * 1280 / img.width)), Image.LANCZOS)
    buf = io.BytesIO()
    img.save(buf, 'JPEG', quality=85, optimize=True, progressive=True)
    return img, buf.getvalue()


def contact_sheet(paths, dest):
    tiles = []
    for i, p in enumerate(paths):
        img = Image.open(p)
        img.thumbnail((400, 300))
        tile = Image.new('RGB', (400, 330), 'white')
        tile.paste(img, ((400 - img.width) // 2, 0))
        ImageDraw.Draw(tile).text((8, 306), os.path.basename(p), fill='black')
        tiles.append(tile)
    if not tiles:
        return
    cols = 4
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * 400, rows * 330), 'white')
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 400, (i // cols) * 330))
    sheet.save(dest, 'JPEG', quality=80)


def search(queries_path, out_dir):
    queries = json.load(open(queries_path, encoding='utf-8'))
    os.makedirs(os.path.join(out_dir, '_sheets'), exist_ok=True)
    for key, query in queries.items():
        kdir = os.path.join(out_dir, key)
        os.makedirs(kdir, exist_ok=True)
        if query.startswith('Category:'):
            params = {'generator': 'categorymembers', 'gcmtitle': query,
                      'gcmtype': 'file', 'gcmlimit': '40'}
        else:
            params = {'generator': 'search', 'gsrsearch': f'{query} filetype:bitmap',
                      'gsrnamespace': '6', 'gsrlimit': '30'}
        cands = [c for c in image_info(params) if acceptable(c)][:12]
        saved = []
        for i, c in enumerate(cands):
            path = os.path.join(kdir, f'{i:02d}.jpg')
            try:
                _, data = to_jpeg(get(c['thumb'], binary=True))
            except Exception as exc:  # noqa: BLE001
                print('  skip', c['title'], exc, file=sys.stderr)
                continue
            open(path, 'wb').write(data)
            c['index'] = i
            saved.append(c)
            time.sleep(0.3)
        json.dump(saved, open(os.path.join(kdir, 'candidates.json'), 'w', encoding='utf-8'), indent=2)
        contact_sheet([os.path.join(kdir, f"{c['index']:02d}.jpg") for c in saved],
                      os.path.join(out_dir, '_sheets', f'{key}.jpg'))
        print(f'{key}: {len(saved)} candidates')


def download(picks_path, photos_dir):
    picks = json.load(open(picks_path, encoding='utf-8'))
    os.makedirs(photos_dir, exist_ok=True)
    credits = []
    for key, titles in picks.items():
        for n, title in enumerate(titles, start=1):
            info = image_info({'titles': title})
            if not info or not acceptable(info[0]):
                raise SystemExit(f'{key}: {title} missing or licence not allowed')
            c = info[0]
            _, data = to_jpeg(get(c['thumb'], binary=True))
            name = f'{key}-{n}.jpg'
            open(os.path.join(photos_dir, name), 'wb').write(data)
            credits.append({'file': name, 'listing': key, 'commons_title': c['title'],
                            'author': c['author'], 'licence': c['licence'],
                            'licence_url': c['licence_url'], 'source': c['source']})
            print(name, '<-', c['title'], f"[{c['licence']}]")
            time.sleep(0.3)
    json.dump(credits, open(os.path.join(photos_dir, 'credits.json'), 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
    with open(os.path.join(photos_dir, 'CREDITS.md'), 'w', encoding='utf-8') as f:
        f.write('# Listing photo credits\n\nAll photos are from Wikimedia Commons under the licence shown. '
                'They were resized to max 1280 px wide and re-encoded as JPEG.\n\n')
        f.write('| File | Author | Licence | Source |\n|---|---|---|---|\n')
        for c in credits:
            author = (c['author'] or 'Unknown').replace('|', '/').replace('\n', ' ')
            f.write(f"| {c['file']} | {author} | {c['licence']} | {c['source']} |\n")


if __name__ == '__main__':
    if len(sys.argv) != 4 or sys.argv[1] not in ('search', 'download'):
        raise SystemExit(__doc__)
    (search if sys.argv[1] == 'search' else download)(sys.argv[2], sys.argv[3])
