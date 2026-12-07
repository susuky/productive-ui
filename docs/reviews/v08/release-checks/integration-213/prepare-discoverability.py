from pathlib import Path
from datetime import datetime,timezone
from html import escape
import json,difflib
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-213'
E=R/'evidence/v08/release-checks/integration-213'
E.mkdir(parents=True,exist_ok=True)
SITE='https://susuky.github.io/productive-ui'
changes=[]
def save(relative,after,reason):
 p=R/relative
 before=p.read_bytes() if p.exists() else None
 if before==after:return
 for side,data in [('before',before),('after',after)]:
  if data is not None:
   target=E/'discoverability-source'/side/relative
   target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
 p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(after)
 changes.append({'path':relative,'beforeBytes':len(before) if before is not None else None,'afterBytes':len(after),'reason':reason})
def metadata(text,name,description,route,poster,language):
 assert 'rel="canonical"' not in text
 url=SITE+route
 schema={'@context':'https://schema.org','@type':'SoftwareApplication','@id':url+'#app','name':name,'url':url,'description':description,'applicationCategory':'BusinessApplication','operatingSystem':'Web browser','inLanguage':language,'screenshot':SITE+poster,'isBasedOn':{'@type':'SoftwareSourceCode','@id':SITE+'/#software','name':'Productive UI','codeRepository':'https://github.com/susuky/productive-ui'},'license':'https://github.com/susuky/productive-ui/blob/main/LICENSE'}
 tags='\n<meta name="description" content="'+escape(description,quote=True)+'">\n<link rel="canonical" href="'+url+'">\n<meta name="robots" content="index,follow,max-image-preview:large">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="Productive UI">\n<meta property="og:title" content="'+escape(name,quote=True)+'">\n<meta property="og:description" content="'+escape(description,quote=True)+'">\n<meta property="og:url" content="'+url+'">\n<meta property="og:image" content="'+SITE+poster+'">\n<meta name="twitter:card" content="summary_large_image">\n<meta name="twitter:title" content="'+escape(name,quote=True)+'">\n<meta name="twitter:description" content="'+escape(description,quote=True)+'">\n<meta name="twitter:image" content="'+SITE+poster+'">\n<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script>\n'
 assert text.count('</head>')==1
 return text.replace('</head>',tags+'</head>')
morrow=R/'docs/studies/morrow-press'
for name in ['index.html','styles.css','app.js','seed.json','sw.js']:
 assert not (morrow/name).exists(),str(morrow/name)
 source=(morrow/'refinement-4'/name).read_bytes()
 if name=='index.html':
  source=metadata(source.decode(),'Morrow Press — Print Studio Workspace','Manage print jobs, original artwork, quantities, materials and quotes in a local workspace with import, export and offline continuation.','/studies/morrow-press/','/work/assets/morrow4.jpg','en').encode()
 elif name=='sw.js':
  source=source.replace(b"morrow-press-refinement-4",b"morrow-press-current-4")
 save('docs/studies/morrow-press/'+name,source,'Promote complete refinement4 to a stable canonical working entry; retain the exact archive.')
frame=R/'docs/studies/frame-studio/index.html'
text=metadata(frame.read_text(),'留白 Frame Studio — 裱框工作台','為裝裱工作室管理案件、原始作品、尺寸、材料與報價，支援完整匯入、匯出與離線續作。','/studies/frame-studio/','/work/assets/frame207.png','zh-Hant')
save(str(frame.relative_to(R)),text.encode(),'Describe the existing working app and its canonical identity without adding product UI.')
p=R/'docs/work/index.html';before=p.read_text()
after=before.replace('../studies/morrow-press/refinement-4/','../studies/morrow-press/').replace(SITE+'/studies/morrow-press/refinement-4/',SITE+'/studies/morrow-press/')
assert after!=before
save(str(p.relative_to(R)),after.encode(),'Link both visible gallery and structured item to the stable Morrow entry.')
p=R/'docs/sitemap.xml';before=p.read_text()
assert before.count('</urlset>')==1
addition=''
for route in ['/studies/frame-studio/','/studies/morrow-press/']:
 assert SITE+route not in before
 addition+='  <url><loc>'+SITE+route+'</loc></url>\n'
save(str(p.relative_to(R)),before.replace('</urlset>',addition+'</urlset>').encode(),'Include the two maintained canonical apps in the existing publication index.')
for relative in ['README.md','README.zh-TW.md']:
 p=R/relative;before=p.read_text();after=before.replace('docs/studies/morrow-press/refinement-4/','docs/studies/morrow-press/').replace(SITE+'/studies/morrow-press/refinement-4/',SITE+'/studies/morrow-press/')
 save(relative,after.encode(),'Point the current working-product link to stable Morrow.')
llms='''# Productive UI

> An open-source UI/UX design engineering skill for coding agents, maintained by susuky under MIT. It takes ordinary product goals through visual direction, implementation, real browser use and further experience improvements.

## Start

- [Working gallery](https://susuky.github.io/productive-ui/work/): Twelve working interfaces and daily-product redesigns, with direct project links.
- [Install and use](https://susuky.github.io/productive-ui/install/): Installation command, prerequisites and ordinary-language requests.
- [Source and guide](https://github.com/susuky/productive-ui): Current English guide and linked Traditional Chinese guide.
- [Core Skill](https://github.com/susuky/productive-ui/blob/main/skills/productive-ui/SKILL.md): The installable design-engineering workflow.
- [Project identity](https://susuky.github.io/productive-ui/about/): Maintainer, source and license.

## Working products

- [Stillwork](https://susuky.github.io/productive-ui/demo/?scene=inbox&mode=after): Team discussion, documents and original materials; current implementation 54.
- [頁邊 Bookshop](https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/): Book browsing, reservations and collection; current 17 and its complete portable app.
- [慢日 MANRI](https://susuky.github.io/productive-ui/studies/plain-brief-photography/): A photographer's services, reference selections and complete inquiry; current 21.
- [Morrow Press](https://susuky.github.io/productive-ui/studies/morrow-press/): Print jobs, artwork, production choices and quotes; current 4.
- [留白 Frame Studio](https://susuky.github.io/productive-ui/studies/frame-studio/): Framing jobs, original artwork, dimensions, materials and quotes; current 207.
- [Training Atlas and Kanso](https://susuky.github.io/productive-ui/cases/): Paired views of daily-product redesigns. Each case retains its original source version and conditions.

[Complete 54/17/21/4 before-and-after](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-evolution-206/index.md) and [Frame 207 before-and-after](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/frame-evolution-207/report.md) include native editing, complete original data/media and cold offline continuation. [Integration210](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/release-checks/integration-210/README.md) records their canonical entry verification.

## Independent results and scope

- [Complete review register](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/README.md): Frozen source versions, criteria, scores, adoption judgments and original failures.
- [Cold203](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-203/phase1-sealed.md): Stillwork53, Book16, MANRI20 and Morrow3 scored 91.5/92/93/91.5. [Sole daily-Skill decision](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-203/phase2-adoption.md).
- [Novice Frame201 delivery](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/novice-builder-201/README.md): Original ordinary brief and first-to-final work. [Cold204](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/frame-cold-204/report.md) scored that input 90/100.
- [Atlas cold205](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-205/02-phase1-sealed.md): Exact fZbC-Kf9 input 85.2/100. [Skill adoption comparison](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-205/03-skill-review.md).
- [Kanso cold209](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-209/02-phase1-sealed-product-review.md): Exact Cxi0QbWP input 94/100, first glance 8/10, daily and world-class judgments Yes. [Current nine-package comparison and adoption decision](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/kanso-cold-209/03-phase2-skill-adoption-review.md).

Scores remain attached to the inputs independently operated. Current implementation evidence and earlier scored products are linked separately.

## Evidence and discoverability

- [Evidence](https://susuky.github.io/productive-ui/evidence/): Methods, observed outcomes and original artifacts.
- [Compare](https://susuky.github.io/productive-ui/compare/): Documented workflows, working results and scope of comparisons.
- [AI Discoverability](https://github.com/susuky/ai-discoverability): Separate installable SEO, GEO and LLMO workflow, audit CLI, controlled benchmark and independent novice run.
- [Actual search observations](https://github.com/susuky/productive-ui/blob/main/docs/discoverability/README.md): Public delivery, indexing notifications and retained Google observations. The unquoted productive-ui rank-one target remains unpassed in those observations.
'''
save('docs/llms.txt',llms.encode(),'Use a concise current navigation index, twelve-project count and exact-input review links; retain the complete previous text.')
record={'at':datetime.now(timezone.utc).isoformat(),'complete':True,'changes':changes,'scope':'Stable Morrow4 entry, Frame metadata, existing gallery/sitemap and concise agent navigation. No product data or existing archived application changed.','sourceProduct':'Morrow refinement4 and Frame 207 from integration210','externalSearchObservationChanged':False,'liveAudit':'pending before/after release observation'}
(E/'discoverability-source/changes.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'changedFiles':len(changes),'paths':[x['path'] for x in changes]}),flush=True)
