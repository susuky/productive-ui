import json, shutil, struct, os
from pathlib import Path
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-275/cache-upgrade'
E=R/'evidence/v08/release-checks/integration-275'
D.mkdir(parents=True,exist_ok=True)
style=BeautifulSoup((R/'docs/reviews/v08/skill-refinement-268/index.html').read_text(),'html.parser').style.string
cases=[
 ('bookshop','頁邊',E/'cache-upgrade-book-offline','published267-upgrade','Nine books, two complete reservations, the original cover and the unfinished new book. The repaired update exposes the actual new draft action.'),
 ('manri','MANRI',E/'cache-upgrade-remaining/manri','published-upgrade','Both complete inquiries, original reference photographs, follow-up history and unfinished work.'),
 ('morrow','Morrow Press',E/'cache-upgrade-remaining/morrow','published-upgrade','Six complete jobs, all six original artworks and the pending production note.')
]
sections=[];copies=[]
for name,title,source,old,description in cases:
    result=json.loads((source/'results.json').read_text())
    assert result['complete'] and result['reproduced'] and not result['errors']
    obs=result['observations'];assert obs[-1]['loadedCurrentSource']
    pair=[]
    for phase,label in [(old,'Published update · old interface retained'),('corrected-upgrade','Repaired update · current interface loaded')]:
        original=source/(phase+'.png');target=D/(name+'-'+phase+'.png')
        shutil.copy2(original,target);assert original.read_bytes()==target.read_bytes()
        w,h=struct.unpack('>II',original.read_bytes()[16:24])
        pair.append(f'<figure><figcaption>{label}</figcaption><a href="{target.name}"><img src="{target.name}" width="{w}" height="{h}" loading="lazy" alt="{title}: {label}"></a></figure>')
        copies.append({'source':str(original.relative_to(R)),'public':str(target.relative_to(R)),'sameBytes':True})
    sections.append(f'<section id="{name}"><h2>{title}</h2><p>{description}</p><div class="pair">{"".join(pair)}</div></section>')
    (D/(name+'-results.json')).write_bytes((source/'results.json').read_bytes())
css=os.path.relpath(R/'docs/site.css',D)
work=os.path.relpath(R/'docs/work',D)+'/'
evidence=os.path.relpath(R/'docs/evidence',D)+'/'
page=f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Deliver the actual update — native browser comparisons | Productive UI</title><meta name="description" content="Three native existing-browser upgrade failures, precise service-worker repairs and complete business-content preservation."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/release-checks/integration-275/cache-upgrade/"><link rel="stylesheet" href="{css}"><style>{style}@media(max-width:360px){th,td{overflow-wrap:anywhere;hyphens:auto}}</style></head><body><main><header><a href="{work}">Productive UI · The work</a><a href="{evidence}">Evidence</a></header><h1>Deliver the actual update</h1><p class="lead">Three existing-browser failures, reproduced with the published ten-minute HTTP cache policy.</p><nav aria-label="Products"><a href="#bookshop">頁邊</a><a href="#manri">MANRI</a><a href="#morrow">Morrow Press</a></nav><p>Each pair uses one browser and the same complete native workspace. The new worker originally installed successfully while copying old HTTP-cached app files into its new offline cache. The repaired installation fetches current files. All three then reopen the current product offline with their original work intact.</p>{''.join(sections)}<section><h2>Observed result</h2><table><thead><tr><th>Product</th><th>Published update</th><th>Repaired update</th><th>Offline continuation</th></tr></thead><tbody><tr><td>頁邊</td><td>Old source executes</td><td>Current source executes</td><td>Complete books, reservations, original cover and draft</td></tr><tr><td>MANRI</td><td>Old source executes</td><td>Current source executes</td><td>Complete inquiries, references, history and draft</td></tr><tr><td>Morrow Press</td><td>Old source executes</td><td>Current source executes</td><td>Complete jobs, original artworks and pending edit</td></tr></tbody></table><p>The change uses the existing precache list with Request cache mode reload during installation and an updated existing cache name. The product's ordinary offline reading path stays in place. Native inputs, loaded response bodies, data observations and failed upgrades are retained.</p><div class="actions"><a href="../CACHE-UPGRADE.md">Reproduction and complete evidence</a><a href="../cache-upgrade.patch">Three-file source patch</a><a href="bookshop-results.json">Bookshop measurements</a><a href="manri-results.json">MANRI measurements</a><a href="morrow-results.json">Morrow measurements</a></div></section></main></body></html>'''
(D/'index.html').write_text(page)
(E/'cache-publication.json').write_text(json.dumps({'matchedPairs':3,'nativeOriginalImages':6,'copies':copies,'independentScoresAssigned':False},indent=2)+'\n')
print(json.dumps({'matchedPairs':3,'nativeOriginalImages':6,'sameBytes':True}))
