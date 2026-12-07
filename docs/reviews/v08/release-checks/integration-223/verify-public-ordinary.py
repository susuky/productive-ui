"""Observe normal public URLs and the installed Skill against the published commit."""
from pathlib import Path
from datetime import datetime, timezone
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urljoin, urlsplit, unquote
import argparse, json, subprocess, urllib.request, urllib.error
from bs4 import BeautifulSoup

ROOT = Path('/home/nvidia/ping/productive-ui')
REVISION = '8465a175e681837f22f9c0ebaff04f035299803d'
SITE = 'https://susuky.github.io/productive-ui/'
parser = argparse.ArgumentParser()
parser.add_argument('--attempt', default='normal-1')
args = parser.parse_args()
assert args.attempt.replace('-', '').isalnum()
OUT = ROOT / 'evidence/v08/release-checks/integration-223/public-release' / args.attempt
OUT.mkdir(parents=True, exist_ok=False)
report = {'sourceCommit': REVISION, 'startedAt': datetime.now(timezone.utc).isoformat(), 'complete': False, 'files': [], 'installedFiles': [], 'googleObservationChanged': False}
def committed(path):
    return subprocess.check_output(['git', 'show', REVISION + ':' + path], cwd=ROOT)
def fetch(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'ProductiveUI-PublicationVerifier/0.8'})
    try:
        with urllib.request.urlopen(request, timeout=45) as response:
            return response.status, response.read(), dict(response.headers)
    except urllib.error.HTTPError as error:
        return error.code, error.read(), dict(error.headers)
def observe(path):
    url = SITE + path.removeprefix('docs/')
    status, body, headers = fetch(url)
    row = {'path': path, 'url': url, 'status': status, 'bytes': len(body), 'exactCommittedSource': body == committed(path)}
    references = []
    if path.endswith('.html'):
        soup = BeautifulSoup(body, 'html.parser')
        row['canonical'] = [tag.get('href', '') for tag in soup.select('link[rel=canonical]')]
        row['description'] = [tag.get('content', '') for tag in soup.select('meta[name=description]')]
        row['robots'] = [tag.get('content', '') for tag in soup.select('meta[name=robots],meta[name=googlebot],meta[name=bingbot]')]
        row['indexable'] = not any('noindex' in value.lower() for value in row['robots'] + [v for k, v in headers.items() if k.lower() == 'x-robots-tag'])
        for tag in soup.select('script[src],link[rel=stylesheet]'):
            link = urljoin(url, tag.get('src') or tag.get('href'))
            if link.startswith(SITE):
                references.append('docs/' + unquote(urlsplit(link).path.removeprefix('/productive-ui/')))
    return row, references
entries = [
    'docs/index.html', 'docs/work/index.html', 'docs/llms.txt',
    'docs/demo/index.html',
    'docs/studies/stillwork/refinement-55/demo/index.html',
    'docs/studies/plain-brief-bookshop/refinement-18/index.html',
    'docs/studies/plain-brief-photography/index.html',
    'docs/studies/plain-brief-photography/refinement-22/index.html',
    'docs/studies/morrow-press/index.html',
    'docs/studies/morrow-press/refinement-5/index.html',
    'docs/studies/frame-studio/index.html',
    'docs/studies/frame-studio/refinement-3/index.html',
]
posters = ['stillwork-stable', 'bookshop-archive', 'photography-stable', 'morrow-stable', 'frame-stable']
entries += ['docs/work/assets/ordinary-223/' + name + '-1440.jpg' for name in posters]
entries += ['docs/studies/plain-brief-bookshop/packages/bookshop-refinement-18-offline.zip']
try:
    with ThreadPoolExecutor(max_workers=4) as pool:
        observations = list(pool.map(observe, entries))
    report['files'] = [row for row, _ in observations]
    refs = sorted(set(path for _, references in observations for path in references) - set(entries))
    with ThreadPoolExecutor(max_workers=4) as pool:
        report['files'] += [row for row, _ in pool.map(observe, refs)]
    for path in ['SKILL.md', 'references/interaction.md', 'references/frontend-engineering.md']:
        url = 'https://raw.githubusercontent.com/susuky/productive-ui/skill/skills/productive-ui/' + path
        status, body, _ = fetch(url)
        report['installedFiles'].append({'path': path, 'url': url, 'status': status, 'bytes': len(body), 'exactCommittedSource': body == committed('skills/productive-ui/' + path)})
    for row in report['files'] + report['installedFiles']:
        assert row['status'] == 200 and row['exactCommittedSource'], row
    stable_metadata = ['docs/index.html', 'docs/work/index.html', 'docs/studies/morrow-press/index.html', 'docs/studies/frame-studio/index.html']
    for path in stable_metadata:
        row = next(row for row in report['files'] if row['path'] == path)
        assert row['indexable'] and row['description'] and row['canonical'] == [row['url'].removesuffix('index.html')], row
    report['complete'] = True
except Exception as error:
    report['failure'] = str(error)
    raise
finally:
    report['finishedAt'] = datetime.now(timezone.utc).isoformat()
    (OUT / 'verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'complete': report['complete'], 'files': len(report['files']), 'installedFiles': len(report['installedFiles']), 'sourceCommit': REVISION}))
