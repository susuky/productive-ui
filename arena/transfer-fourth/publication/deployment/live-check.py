from pathlib import Path
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from datetime import datetime, timezone
import json

root = Path(__file__).resolve().parents[4]
out = Path(__file__).resolve().parent
class Head(HTMLParser):
    def __init__(self):
        super().__init__(); self.values = {}; self.title = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'meta':
            key = a.get('name') or a.get('property')
            if key in ('description', 'og:url', 'og:title', 'og:description'): self.values[key] = a.get('content')
        if tag == 'link' and a.get('rel') == 'canonical': self.values['canonical'] = a.get('href')
        if tag == 'title': self.title = True
    def handle_endtag(self, tag):
        if tag == 'title': self.title = False
    def handle_data(self, text):
        if self.title: self.values['title'] = self.values.get('title', '') + text

paths = ['arena/transfer-fourth-study.html', 'arena/task-curve-desk.html', 'arena/task-checkin-desk.html', 'arena/task-map-rounds.html', 'arena/task-kitchen-batch.html', 'arena/task-room-ledger.html', 'arena/task-json-notes.html', 'studies/plain-brief-bookshop/refinement-18/']
rows = []
for relative in paths:
    file = root / 'docs' / relative
    if file.is_dir(): file = file / 'index.html'
    source = Head(); source.feed(file.read_text())
    url = 'https://susuky.github.io/productive-ui/' + relative
    with urlopen(Request(url, headers={'Cache-Control': 'no-cache'}), timeout=30) as response:
        status = response.status; html = response.read().decode('utf-8')
    deployed = Head(); deployed.feed(html)
    rows.append({'url': url, 'httpStatus': status, 'source': source.values, 'deployed': deployed.values, 'passed': status == 200 and source.values == deployed.values and bool(deployed.values.get('description')) and deployed.values.get('canonical') == deployed.values.get('og:url') == url})
result = {'checkedAt': datetime.now(timezone.utc).isoformat(), 'revision': '9fab38e9483f7718e38506c1560fb72bd30cc74b', 'workflowRun': 49110714710, 'pages': rows, 'passed': all(row['passed'] for row in rows)}
(out / 'live-check.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(0 if result['passed'] else 1)
