from pathlib import Path
import json,re,shutil,html,struct
r318=Path('/home/nvidia/ping/productive-ui');w318=r318/'.artifacts/integration-318-exact-source';e318=r318/'evidence/v08/release-checks/integration-318'
base318='https://susuky.github.io/productive-ui/'
owned318=[]
def put318(relative,content):
 p=w318/relative;p.parent.mkdir(parents=True,exist_ok=True)
 if p.exists():
  before=e318/'before-publication'/relative;before.parent.mkdir(parents=True,exist_ok=True)
  if not before.exists():shutil.copy2(p,before)
 p.write_text(content);owned318.append(relative)
app318=[
 ('cue','cue-desk','Cue Desk — 場務工作台','Local stage-management workspace for complete shows, running orders, task notes, drafts, history and portable handoff documents.'),
 ('shoe','shoe-bench','Shoe Bench — 履修所','Repair-shop workspace for complete tickets, original photographs, customer notes, quotes, incremental payments, repair history and pickup.')
]
sourceRows318=[]
for candidate,slug,title,description in app318:
 source=r318/'docs/reviews/v08/cue-shoe-refinement-310'/candidate/'source'
 destination=w318/'docs/apps'/slug;destination.mkdir(parents=True,exist_ok=True)
 for p in source.iterdir():
  if p.is_file():
   target=destination/p.name;shutil.copy2(p,target);target.chmod(0o644);owned318.append(str(target.relative_to(w318)))
   sourceRows318.append({'source':str(p.relative_to(r318)),'target':str(target.relative_to(w318)),'bytes':p.stat().st_size,'directBytesEqual':p.read_bytes()==target.read_bytes()})
 url=base318+'apps/'+slug+'/'
 schema={'@context':'https://schema.org','@type':'SoftwareApplication','@id':url+'#app','name':title.split(' — ')[0],'alternateName':'履修所' if candidate=='shoe' else '場務工作台','url':url,'description':description,'applicationCategory':'ProductivityApplication','operatingSystem':'Web browser','isAccessibleForFree':True,'isPartOf':{'@id':base318+'#software'},'author':{'@type':'Person','name':'susuky','url':'https://github.com/susuky'}}
 head='\n<meta name="description" content="'+html.escape(description,quote=True)+'"><link rel="canonical" href="'+url+'"><meta name="robots" content="index,follow,max-image-preview:large">\n<meta property="og:type" content="website"><meta property="og:site_name" content="Productive UI"><meta property="og:title" content="'+html.escape(title,quote=True)+'"><meta property="og:description" content="'+html.escape(description,quote=True)+'"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base318+'assets/social.png"><meta name="twitter:card" content="summary_large_image">\n<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+'</script>\n'
 text=(destination/'index.html').read_text();text=text.replace('</head>',head+'</head>',1)
 put318('docs/apps/'+slug+'/index.html',text)
 # The installation scope stays part of each existing cache name. The original runtime, original files and native formats are unchanged.
 for p in source.iterdir():
  if p.is_file() and p.name!='index.html':assert p.read_bytes()==(destination/p.name).read_bytes()
(e318/'working-entry-source.json').write_text(json.dumps(sourceRows318,indent=2,ensure_ascii=False)+'\n')
assets318={
 'stillwork':r318/'evidence/v08/interface-refinement-319/screens/stillwork-after-original-workspace-1440.png',
 'borrowed':r318/'evidence/v08/interface-refinement-319/screens/borrowed-after-original-workspace-1440.png',
 'morrow':r318/'evidence/v08/interface-refinement-319/screens/morrow-after-original-workspace-1440.png',
 'frame':r318/'evidence/v08/interface-refinement-319/screens/frame-after-original-workspace-1440.png',
 'manri':r318/'evidence/v08/interface-refinement-319/screens/manri-after-first-1440.png',
 'bookshop':r318/'evidence/v08/interface-refinement-319/screens/bookshop-after-first-1440.png',
 'cue':r318/'docs/reviews/v08/cue-shoe-refinement-310/gallery-cue/assets/cue-final-matched-1440.viewport.jpg',
 'shoe':r318/'docs/reviews/v08/cue-shoe-refinement-310/gallery-shoe/assets/shoe-after-r3-1440-normal.viewport.jpg'}
assetRows318=[]
for name,p in assets318.items():
 relative='docs/work/assets/refinement-318/'+name+p.suffix
 target=w318/relative;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,target);target.chmod(0o644);owned318.append(relative)
 assetRows318.append({'name':name,'source':str(p.relative_to(r318)),'target':relative,'bytes':p.stat().st_size,'directBytesEqual':p.read_bytes()==target.read_bytes()})
gallery318=(w318/'docs/work/index.html').read_text()
for old,name in [
 ('assets/ordinary-246/morrow-1440.jpg','morrow'),
 ('assets/ordinary-246/frame-1440.jpg','frame'),
 ('assets/ordinary-246/photography-1440.jpg','manri'),
 ('assets/ordinary-246/stillwork-1440.jpg','stillwork'),
 ('assets/ordinary-223/bookshop-archive-1440.jpg','bookshop'),
 ('assets/borrowed-243/desktop.png','borrowed')]:
 assert old in gallery318
 gallery318=gallery318.replace(old,'assets/refinement-318/'+name+assets318[name].suffix)
gallery318=gallery318.replace('thirteen interfaces','fifteen interfaces').replace('All <span>13</span>','All <span>15</span>').replace('>13 projects<','>15 projects<').replace('keeps eight community tools','keeps complete community tools')
newCards318='<article class="work-card" data-category="workspaces" data-search="cue desk stage shows running order tasks handoff 場務 演出 交班"><a href="../apps/cue-desk/"><div class="work-image"><img src="assets/refinement-318/cue.jpg" width="1440" height="900" alt="Cue Desk shows the complete running order, task timing and handoff notes" loading="lazy"></div><div class="work-caption"><h2>Cue Desk</h2><span>Stage management <b aria-hidden="true">↗</b></span></div></a></article>\n<article class="work-card" data-category="workspaces" data-search="shoe bench repair tickets photographs payments pickup 履修所 修鞋 維修 收款"><a href="../apps/shoe-bench/"><div class="work-image"><img src="assets/refinement-318/shoe.jpg" width="1440" height="900" alt="Shoe Bench pairs original shoe photographs with the complete repair ticket, payment and work history" loading="lazy"></div><div class="work-caption"><h2>履修所 <span class="name-latin">Shoe Bench</span></h2><span>Repair workbench <b aria-hidden="true">↗</b></span></div></a></article>\n'
assert '</div>\n<div class="work-empty"' in gallery318
gallery318=gallery318.replace('</div>\n<div class="work-empty"',newCards318+'</div>\n<div class="work-empty"',1)
schemaMatch318=re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',gallery318);schema318=json.loads(schemaMatch318.group(1));items318=schema318['mainEntity']['itemListElement']
for name,slug in [('Cue Desk','cue-desk'),('Shoe Bench','shoe-bench')]:items318.append({'@type':'ListItem','position':len(items318)+1,'name':name,'url':base318+'apps/'+slug+'/'})
assert len(items318)==15
gallery318=gallery318[:schemaMatch318.start(1)]+json.dumps(schema318,ensure_ascii=False,separators=(',',':'))+gallery318[schemaMatch318.end(1):]
put318('docs/work/index.html',gallery318)
sitemap318=(w318/'docs/sitemap.xml').read_text()
for _,slug,_,_ in app318:
 loc=base318+'apps/'+slug+'/'
 assert loc not in sitemap318
 sitemap318=sitemap318.replace('</urlset>','  <url><loc>'+loc+'</loc></url>\n</urlset>')
put318('docs/sitemap.xml',sitemap318)
(e318/'current-gallery-assets.json').write_text(json.dumps(assetRows318,indent=2)+'\n')
(e318/'working-entry-owned-paths.json').write_text(json.dumps(sorted(set(owned318)),indent=2)+'\n')
print(json.dumps({'newWorkingEntries':2,'galleryProjects':len(items318),'sitemapEntries':sitemap318.count('<url>'),'actualScreens':len(assetRows318),'ownedFiles':len(set(owned318))}))
