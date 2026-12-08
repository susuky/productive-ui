import json, shutil, zipfile
from pathlib import Path
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/actual-refinement-262'
E=R/'evidence/v08/release-checks/integration-273'
mapping=json.loads((D/'source-map.json').read_text())
published=[]
for row in mapping['files']:
    source=R/row['overlay']
    assert source.read_bytes()==(R/row['candidate']).read_bytes()
    relative=Path(row['overlay']).relative_to('.artifacts/actual-refinement-262/overlay')
    target=D/'source'/relative
    target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(source,target)
    published.append({'application':row['application'],'path':row['path'],'publicSource':str(target.relative_to(R)),'preimage':row['preimage']})
with zipfile.ZipFile(D/'candidate-source.zip','w',zipfile.ZIP_DEFLATED) as archive:
    for row in published:
        path=R/row['publicSource']
        archive.write(path,path.relative_to(D/'source'))
images=json.loads((D/'gallery-map.json').read_text())
(D/'gallery').mkdir(exist_ok=True)
for item in images:
    src=R/item['gallery']
    assert src.read_bytes()==(R/item['original']).read_bytes()
    shutil.copy2(src,D/'gallery'/src.name)
styles=BeautifulSoup((R/'docs/reviews/v08/skill-refinement-268/index.html').read_text(),'html.parser').style.string
cases=[
 ('atlas-workout','Training Atlas · Working sets','The same four exercises and 12 mixed sets. At desktop width, paired cards expose all four headings while keeping the original notes and usable set controls.'),
 ('atlas-journal','Training Atlas · Journal','The existing action area exposes originals belonging to the workout, exercise and set.'),
 ('atlas-originals','Training Atlas · Originals','The ordinary entry opens the original files with their owning workout context. The native journey downloaded all three original 1200 × 800 images.'),
 ('kanso-titles','Kanso · Finding a note','Identical long titles keep their complete stored text. The existing preview distinguishes the actual file or note content.'),
 ('kanso-import','Kanso · Workspace restore','The completion message reports committed notes, attachments, unfinished captures and their files.'),
 ('kanso-image','Kanso · Original image','The existing reading surface exposes a 44 × 44 original download action. Native image editing, caption, sizing and the original parser remain in place.')
]
sections=[]
for case,title,description in cases:
    for width in [1440,390,320]:
        pair=[]
        for phase in ['before','after']:
            row=next(r for r in images if r['case']==case and r['phase']==phase and r['viewport']['width']==width)
            file=Path(row['gallery']).name; height=row['viewport']['height']
            pair.append(f'<figure><figcaption>{phase.title()} · {width} × {height}</figcaption><a href="gallery/{file}"><img src="gallery/{file}" width="{width}" height="{height}" loading="lazy" alt="{title}, {phase}, {width} pixels"></a></figure>')
        cls=' phone' if width<500 else ''
        sections.append(f'<section id="{case}-{width}"><h2>{title} · {width}</h2>'+(f'<p>{description}</p>' if width==1440 else '')+f'<div class="pair{cls}">'+''.join(pair)+'</div></section>')
nav=''.join(f'<a href="#{case}-1440">{title}</a>' for case,title,_ in cases)
html='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Training Atlas and Kanso — native before and after | Productive UI</title><meta name="description" content="18 matched native comparisons: complete training records, original attachments, long note titles and real workspace restoration."><meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/actual-refinement-262/"><link rel="stylesheet" href="../../../site.css"><style>'''+styles+'''</style></head><body><main><header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header><h1>Make the daily work easier to see</h1><p class="lead">18 native before-and-after pairs. Training Atlas and Kanso, with complete original work.</p><nav aria-label="Comparisons">'''+nav+'''</nav>'''+''.join(sections)+'''<section><h2>Measured in the running products</h2><table><thead><tr><th>Journey</th><th>Observed result</th></tr></thead><tbody><tr><td>Kanso results at 320px</td><td>The first two same-title rows change from about 195.9px to 110.1px each, using their original content.</td></tr><tr><td>Atlas at 200% text</td><td>The 320px journal card has 286px client and scroll widths. The originals control measures 121.1 × 49.6px; the edit action remains 44 × 44px.</td></tr><tr><td>Atlas fresh restoration</td><td>91 records, three original files and the unfinished six-set plan. The next edit survives another browser and server reopen.</td></tr><tr><td>Kanso fresh restoration</td><td>12 notes, 10 original attachments, one unfinished capture and its original 86-byte file. Original downloads and the next saved edit survive reopening.</td></tr></tbody></table><p>The images above are unchanged native captures. The source package contains the 20 changed files and exact application patches against Atlas 257 and Kanso 255. Complete private review runtimes remain separate from the public source overlay.</p><div class="actions"><a href="candidate-source.zip" download>Download the source changes</a><a href="atlas.patch">Atlas patch</a><a href="kanso.patch">Kanso patch</a><a href="HANDOFF.md">Native workflow evidence</a><a href="gallery-map.json">Original image sources</a><a href="../actual-cold-258/REVIEW.md">Earlier independent review · 258</a></div></section></main></body></html>'''
(D/'index.html').write_text(html)
receipt={'changedSources':published,'matchedPairs':18,'originalImages':36,'allImagesCopiedUnchanged':all((D/'gallery'/Path(r['gallery']).name).read_bytes()==(R/r['original']).read_bytes() for r in images),'sourceZipBytes':(D/'candidate-source.zip').stat().st_size,'reviewScores':'262 has no assigned new score; 264 independent review is in progress','formalApplicationChanges':False}
(E/'publication262.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in receipt.items() if k!='changedSources'}))
