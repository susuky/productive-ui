from pathlib import Path
import json,re,shutil,struct
ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/borrowed-evolution-243';E=ROOT/'evidence/v08/borrowed-evolution-243'
OUT=ROOT/'docs/studies/borrowed-workshop'
assert not OUT.exists()
shutil.copytree(E/'source',OUT)
url='https://susuky.github.io/productive-ui/studies/borrowed-workshop/candidate-v2/'
title='借物所 — Community Tool Lending | Productive UI'
description='A working community tool ledger built with Productive UI: lend, return, correct loans, manage reservations and restore complete records and drafts.'
head='<meta name="description" content="'+description+'"><link rel="canonical" href="'+url+'"><meta name="robots" content="index,follow,max-image-preview:large"><meta property="og:type" content="website"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+description+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="https://susuky.github.io/productive-ui/work/assets/borrowed-243/desktop.png"><meta name="twitter:card" content="summary_large_image">'
p=OUT/'candidate-v2/index.html';s=p.read_text();s=s.replace('<title>借物所 · 榕樹社區工具台帳</title>','<title>'+title+'</title>');s=s.replace('</head>',head+'</head>');p.write_text(s)
for p in OUT.rglob('*.html'):
 if p==OUT/'candidate-v2/index.html':continue
 s=p.read_text();p.write_text(s.replace('</head>','<meta name="robots" content="noindex,follow"></head>'))
poster=ROOT/'docs/work/assets/borrowed-243/desktop.png';poster.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(E/'candidate-v2-run1/first-desktop.png',poster)
dims=lambda p:struct.unpack('>II',p.read_bytes()[16:24])
pairs=[
 ('first-desktop','Working ledger','All eight original tools, their current borrowers and the next reservation remain visible.'),
 ('first-phone','Phone ledger','The same complete tools fit the narrow workspace.'),
 ('success-desktop','Return feedback','After the same completed return, feedback and Undo share the search row. The ledger no longer moves down by 67 px.'),
 ('success-phone','Phone return feedback','The same operation keeps the ledger in place instead of shifting it down by 75 px.')
]
parts=[]
for name,label,desc in pairs:
 figures=[]
 for phase,folder in [('before','baseline-run2'),('after','candidate-v2-run1')]:
  src=E/folder/(name+'.png');dest=D/'assets'/(name+'-'+phase+'.png');dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dest)
  w,h=dims(src);rel='assets/'+dest.name
  figures.append(f'<figure><figcaption>{phase.title()} · {w} × {h}</figcaption><a href="{rel}"><img src="{rel}" width="{w}" height="{h}" alt="{label}, {phase}" loading="lazy"></a></figure>')
 parts.append(f'<section id="{name}"><h2>{label}</h2><p>{desc}</p><div class="pair'+(' phone' if 'phone' in name else '')+'">'+''.join(figures)+'</div></section>')
style=re.search(r'<style>(.*?)</style>',(ROOT/'docs/reviews/v08/ordinary-evolution-238/index.html').read_text(),re.S).group(1)
gallery='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Borrowed workshop, refined — Productive UI 243</title>
<meta name="description" content="Matched native before-and-after views of a community tool ledger, with direct loan and reservation correction, complete draft continuity and offline restore.">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/borrowed-evolution-243/">
<link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>A ledger that stays with the work.</h1>
<p class="lead">An ordinary community borrowing brief, built using Productive UI and refined through real use. Open each original capture at its recorded size.</p>
<p class="actions"><a href="../../../studies/borrowed-workshop/candidate-v2/">Use 借物所</a><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/borrowed-evolution-243/HANDOFF.md">Source and every attempt</a></p>
<p>Correct an existing borrower, contact, location or date without rebuilding the loan. Edit a queued request while retaining its original identity, creation time and position. On a phone, forms return to the exact tool and action.</p>
<p>The final candidate passes 13 native comparison checks and five additional ordinary-operation checks. Its archived source was independently replayed: 13 passed, zero failed, no page errors. All eight tools, seven concurrent drafts, native Undo/Redo, offline editing and restore remain in the retained evidence.</p>
<p><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/sole-skill-cold-240/PRODUCT-SCORE.md">The original builder-reviewer's sealed 89/100 assessment</a> applies to the earlier V4 product. This implementation records its changes and operated results without assigning a new review score.</p>
'''+''.join(parts)+'''<section><h2>Inspect the complete work.</h2><p class="actions"><a href="https://github.com/susuky/productive-ui/blob/main/evidence/v08/borrowed-evolution-243/REPRODUCE.md">Reproduce from archived source</a><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/borrowed-evolution-243/OPERATIONS.md">Ordinary operations and retained observations</a></p></section></main></body></html>'''
first=gallery.index('<h1>');body=gallery.index('<section id="first-desktop">')
proof=gallery[gallery.index('<p>Correct an existing'):body]
intro='<h1>Borrowed, refined.</h1>\n<p class="lead">Complete loans and reservations, with direct corrections and a steady working view.</p>\n<p class="actions"><a href="../../../studies/borrowed-workshop/candidate-v2/">Use 借物所</a><a href="https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/borrowed-evolution-243/HANDOFF.md">Source and every attempt</a></p>\n'
gallery=gallery[:first]+intro+gallery[body:]
gallery=gallery.replace('<section><h2>Inspect the complete work.</h2>','<section><h2>Operated results.</h2>'+proof+'</section><section><h2>Inspect the complete work.</h2>')
(D/'index.html').write_text(gallery)
p=ROOT/'docs/work/index.html';s=p.read_text()
s=s.replace('Explore twelve interfaces','Explore thirteen interfaces').replace('All <span>12</span>','All <span>13</span>').replace('>12 projects</p>','>13 projects</p>')
card='''<article class="work-card" data-category="workspaces" data-search="借物所 borrowed community tools lending reservations inventory 台帳 借用 預約">
<a href="../studies/borrowed-workshop/candidate-v2/"><div class="work-image"><img src="assets/borrowed-243/desktop.png" width="1440" height="900" alt="借物所 keeps eight community tools, borrowers and reservation order in a compact working ledger" loading="lazy"></div><div class="work-caption"><h2>借物所</h2><span>Community lending <b aria-hidden="true">↗</b></span></div></a>
</article>
'''
marker='<article class="work-card" data-category="workspaces" data-search="mend repair cafe volunteers schedule sessions service">'
assert s.count(marker)==1;s=s.replace(marker,card+marker)
match=re.search(r'<script type="application/ld\+json">(.*?)</script>',s,re.S);schema=json.loads(match.group(1))
items=schema['mainEntity']['itemListElement'];items.insert(9,{'@type':'ListItem','name':'借物所','url':url})
for pos,item in enumerate(items,1):item['position']=pos
s=s[:match.start(1)]+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+s[match.end(1):];p.write_text(s)
p=ROOT/'docs/sitemap.xml';s=p.read_text()
if url not in s:s=s.replace('</urlset>','  <url><loc>'+url+'</loc></url>\n</urlset>');p.write_text(s)
report={'source':'evidence/v08/borrowed-evolution-243/source','publicRoot':str(OUT.relative_to(ROOT)),'entry':url,'publicationChanges':'HTML title/search metadata only; app.js, style.css, sw.js, original fixture and reusable material sources copied directly. Historical variants keep noindex.','galleryPairs':4,'nativeImagesCopied':8,'workGalleryCount':len(items)}
(E/'publication-layout.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(report,ensure_ascii=False))
