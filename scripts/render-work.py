#!/usr/bin/env python3
"""Render the public Work catalog from its small maintained product manifest."""
from pathlib import Path
from html import escape
from urllib.parse import urljoin
import json
import re

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "docs/work/index.html"
BASE = "https://susuky.github.io/productive-ui/work/"
catalog = json.loads((ROOT / "docs/work/catalog.json").read_text())
entries = catalog["projects"]
cards = []
for item in entries:
    e = {key: escape(str(value), quote=True) for key, value in item.items()}
    action = "Open app" if item["access"] == "browser" else "View case"
    links = "".join(f'<a href="{e[key]}"'+(' download' if key == 'sample' else '')+f' aria-label="{label} for {e["name"]}">{label}</a>' for key,label in [("brief","Brief"),("sample","Sample"),("source","Source"),("evidence","Checks"),("license","License")] if item.get(key))
    cards.append(f'''<article class="work-card" id="{e['id']}" data-job="{e['job']}" data-format="{e['format']}" data-category="{e['category']}" data-access="{e['access']}" data-search="{e['keywords']}">
<a href="{e['href']}" aria-label="{e['name']} {action}"><div class="work-image {e.get('imageClass','')}"><img src="{e['image']}" width="{e['width']}" height="{e['height']}" alt="{e['alt']}" loading="lazy"></div><div class="work-caption"><h2>{e['name']}</h2> <span>{action} <b aria-hidden="true">↗</b></span></div></a>
<div class="work-details"><p>{e['task']}</p><details class="work-files"><summary aria-label="Files for {e['name']}">Files</summary><div class="work-files-menu">{links}</div></details></div>
</article>''')
content = PAGE.read_text()
content = re.sub(r'(<div class="work-grid" id="projects">).*?(</div>\s*<div class="work-empty")',
                 lambda m: m[1] + "\n" + "\n".join(cards) + "\n" + m[2], content, flags=re.S)
content = re.sub(r'(value="all"[^>]*>All <span>)\d+', lambda m:m[1]+str(len(entries)), content)
content = re.sub(r'(<p class="sr-only" id="work-count"[^>]*>)\d+ projects', lambda m:m[1]+str(len(entries))+" projects", content)
schema = {"@context":"https://schema.org","@type":"CollectionPage","@id":BASE+"#collection",
          "name":"Working UI Examples","url":BASE,
          "description":"Browser tools for subtitles, split bills, geometry, quotes and flashcards. Browse by task and interface, try a sample and inspect its source and checks.",
          "mainEntity":{"@type":"ItemList","itemListElement":[
              {"@type":"ListItem","position":n,"name":i["name"],"url":urljoin(BASE,i["href"]),"description":i["task"]}
              for n,i in enumerate(entries,1)]}}
content = re.sub(r'<script type="application/ld\+json">.*?</script>',
                 lambda m:'<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False).replace("<","\\u003c")+'</script>', content, flags=re.S)
PAGE.write_text(content)
print(f"Rendered {len(entries)} projects: {sum(i['access']=='browser' for i in entries)} browser entries, {sum(i['access']=='case' for i in entries)} cases.")
