#!/usr/bin/env python3
"""Verify the published study, first-delivery entries and archived preview URLs."""
from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.parse import urljoin
import json, subprocess

ROOT = Path(__file__).resolve().parents[4]
OUT = Path(__file__).resolve().parent
BASE = 'https://susuky.github.io/productive-ui/'
REVISION = '543da208c8a86395319c2b352c7017fffb28dd7f'

def fetch(url, method='GET'):
    try:
        with urlopen(Request(url, method=method), timeout=40) as response:
            data = response.read() if method == 'GET' else b''
            return {'url': url, 'finalUrl': response.url, 'status': response.status,
                    'bytes': len(data) if data else int(response.headers.get('Content-Length', 0)),
                    'contentType': response.headers.get('Content-Type'), 'data': data}
    except Exception as error:
        return {'url': url, 'status': None, 'error': str(error), 'data': b''}

result = {'observedAt': datetime.now(timezone.utc).isoformat(), 'revision': REVISION, 'checks': []}
workflow = subprocess.run(['gh', 'run', 'view', '49058901503', '--json', 'status,conclusion,headSha,url,jobs'], text=True, capture_output=True, check=True)
result['workflow'] = json.loads(workflow.stdout)
assert result['workflow']['conclusion'] == 'success'
assert result['workflow']['headSha'] == REVISION
record = fetch(BASE + 'arena/data.js')
assert record['status'] == 200, record
source = record['data'].decode()
all_records = json.loads(source[source.index('['):].rstrip().rstrip(';'))
records = [r for r in all_records if r['id'].startswith('transfer2-r')]
assert len(records) == 36

def strings(value):
    if isinstance(value, str): yield value
    elif isinstance(value, list):
        for item in value: yield from strings(item)
    elif isinstance(value, dict):
        for item in value.values(): yield from strings(item)

previews = sorted({s for r in records for s in strings(r) if 'raw.githubusercontent.com/susuky/productive-ui/' in s and '/docs/arena/images/' in s and s.endswith('.webp')})
assert len(previews) == 216, {'previewCount': len(previews)}
assert all('/' + REVISION + '/' in url for url in previews)
entries = [BASE + r['candidate'].removeprefix('docs/').rstrip('/') + '/' + r['entry'] for r in records]
work = [(url, 'GET') for url in entries] + [(url, 'HEAD') for url in previews]
with ThreadPoolExecutor(max_workers=4) as pool:
    for response in pool.map(lambda item: fetch(*item), work):
        data = response.pop('data')
        response['passed'] = response['status'] == 200 and response.get('bytes', 0) > 0
        result['checks'].append(response)
for route in ['arena/transfer-second-study.html', 'studies/plain-brief-bookshop/refinement-18/index.html', 'sitemap.xml']:
    response = fetch(BASE + route)
    text = response.pop('data').decode()
    response['passed'] = response['status'] == 200
    if route.endswith('refinement-18/index.html'):
        response['canonicalPresent'] = 'https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/' in text
        response['pageTitlePresent'] = 'Page Edge' in text
        response['noindexPresent'] = 'noindex' in text.lower()
        response['passed'] &= response['canonicalPresent'] and response['pageTitlePresent'] and not response['noindexPresent']
    if route == 'sitemap.xml':
        response['pageEdgePresent'] = 'studies/plain-brief-bookshop/refinement-18/' in text
        response['secondStudyPresent'] = 'arena/transfer-second-study.html' in text
        response['passed'] &= response['pageEdgePresent'] and response['secondStudyPresent']
    result['checks'].append(response)
result['entryCount'] = len(entries)
result['previewCount'] = len(previews)
result['failed'] = [item for item in result['checks'] if not item['passed']]
result['completedAt'] = datetime.now(timezone.utc).isoformat()
(OUT / 'live-public.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({key: result[key] for key in ['observedAt','completedAt','revision','entryCount','previewCount','failed']}, ensure_ascii=False))
raise SystemExit(bool(result['failed']))
