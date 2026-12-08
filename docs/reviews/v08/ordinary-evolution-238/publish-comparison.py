"""Publish the 238 native before/after captures and update four work posters."""
from pathlib import Path
from html import escape
import json, shutil
ROOT=Path('/home/nvidia/ping/productive-ui')
EV=ROOT/'evidence/v08/ordinary-evolution-238'
DOC=ROOT/'docs/reviews/v08/ordinary-evolution-238'
ASSETS=DOC/'assets'
assert not ASSETS.exists()
pairs=[
 ('stillwork-start','Stillwork · start writing','The working page gives the subject, message and contact their own clear positions.',1440,900,'runtime-2-stillwork/before-stillwork-1440/01-empty-first.jpg','runtime-2-stillwork/after-stillwork-1440/01-empty-first.jpg'),
 ('stillwork-replies','Stillwork · complete replies','Complete replies share the body alignment; each keeps its own download action.',1440,900,'runtime-2-stillwork/before-stillwork-1440/02-full-conversation.jpg','runtime-2-stillwork/after-stillwork-1440/02-full-conversation.jpg'),
 ('stillwork-place','Stillwork · return to writing','Read → Edit resumes at Station 17 in the same complete long document.',320,740,'runtime-2-stillwork/before-stillwork-320/05-station17-edit.jpg','runtime-2-stillwork/after-stillwork-320/05-station17-edit.jpg'),
 ('manri-entry','MANRI · photography first','The Chinese heading and original photograph lead; the English phrase becomes a supporting note.',1440,900,'runtime-1-other-products/before-photography-1440/01-home-first.jpg','runtime-2-other-products/after-photography-1440/01-home-first.jpg'),
 ('manri-arrangement','MANRI · arrange the shoot','The full customer request stays beside the photographer’s arrangement.',1440,900,'runtime-1-other-products/before-photography-1440/03-owner-selected.jpg','runtime-2-other-products/after-photography-1440/03-owner-selected.jpg'),
 ('manri-large','MANRI · 320 px, 200% text','The native date field fits within the enlarged-text working area; complete names and arrangements remain available.',320,740,'runtime-1-other-products/before-photography-320/owner-large-root2x-focus.jpg','runtime-2-other-products/after-photography-320/owner-large-root2x-focus.jpg'),
 ('morrow-reference','Morrow · write beside the original','The same original artwork stays visible while editing the production notes.',320,740,'runtime-1-other-products/before-morrow-320/03-long-note-with-artwork.jpg','runtime-2-other-products/after-morrow-320/03-long-note-with-artwork.jpg'),
 ('morrow-large','Morrow · 320 px, 200% text','The active comparison bar keeps the artwork and Details reachable above the enlarged form.',320,740,'runtime-1-other-products/before-morrow-320/print-large-root2x-scrolled.jpg','runtime-2-other-products/after-morrow-320/print-large-root2x-scrolled.jpg'),
 ('frame-desktop','Frame Studio · the work leads','The title and operations share a heading; the original artwork moves up by about 46 px.',1440,900,'runtime-1-other-products/before-frame-1440/02-complete-selected-work.jpg','runtime-1-other-products/after-frame-1440/02-complete-selected-work.jpg'),
 ('frame-phone','Frame Studio · materials on the phone','The full original, dimensions, four material prices and total remain in the working view.',320,740,'runtime-1-other-products/before-frame-320/02-complete-selected-work.jpg','runtime-1-other-products/after-frame-320/02-complete-selected-work.jpg'),
]
for row in pairs:
 for source in row[-2:]:assert (EV/source).is_file(),source
ASSETS.mkdir()
sections=[]
records=[]
for key,title,description,width,height,before,after in pairs:
 figures=[]
 for side,source in [('before',before),('after',after)]:
  name=key+'-'+side+'.jpg'
  shutil.copy2(EV/source,ASSETS/name)
  assert (ASSETS/name).read_bytes()==(EV/source).read_bytes()
  figures.append('<figure><figcaption>'+side.title()+'</figcaption><a href="assets/'+name+'"><img src="assets/'+name+'" width="'+str(width)+'" height="'+str(height)+'" loading="lazy" alt="'+escape(title+' — '+side)+'"></a></figure>')
 sections.append('<section id="'+key+'"><h2>'+escape(title)+'</h2><p>'+escape(description)+'</p><div class="pair'+(' phone' if width==320 else '')+'">'+''.join(figures)+'</div></section>')
 records.append({'id':key,'title':title,'viewport':{'width':width,'height':height},'before':before,'after':after})
source_url='https://github.com/susuky/productive-ui/blob/main/'
page='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Four working interfaces, refined — Productive UI 238</title>
<meta name="description" content="Ten matched before-and-after views of Stillwork, MANRI, Morrow Press and Frame Studio, with complete native data and operated results.">
<meta name="robots" content="noindex,follow">
<link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/ordinary-evolution-238/">
<link rel="stylesheet" href="../../../site.css">
<style>
body{margin:0;background:#f6f5ef;color:#233a31;font-family:Manrope,system-ui,sans-serif}
main{max-width:1360px;margin:auto;padding:32px clamp(16px,4vw,64px) 80px}
header{display:flex;gap:24px;align-items:center;justify-content:space-between;padding-bottom:28px;border-bottom:1px solid #c8cec5}
a{color:inherit;text-underline-offset:.2em}h1{font:500 clamp(2rem,5vw,4.5rem)/1.06 Georgia,serif;max-width:18ch;margin:48px 0 20px}
h2{font:500 clamp(1.5rem,3vw,2.25rem)/1.2 Georgia,serif;margin:0 0 12px}
p{line-height:1.7;max-width:82ch}.lead{font-size:1.125rem}nav{display:flex;flex-wrap:wrap;gap:12px 24px;margin:24px 0}
section{padding:40px 0;border-top:1px solid #c8cec5;scroll-margin-top:24px}.pair{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px}
.pair.phone{max-width:760px}figure{margin:12px 0 0;min-width:0}figcaption{font-size:.875rem;font-weight:700;margin-bottom:8px}img{display:block;width:100%;height:auto;border:1px solid #c8cec5;background:#fff}
table{border-collapse:collapse;width:100%;max-width:900px;margin:24px 0}th,td{text-align:left;vertical-align:top;border-bottom:1px solid #c8cec5;padding:12px 8px;line-height:1.5}
th:first-child,td:first-child{padding-left:0}.actions{display:flex;flex-wrap:wrap;gap:12px 24px}
@media(max-width:640px){.pair{grid-template-columns:1fr}.pair.phone{max-width:360px}header{align-items:flex-start;font-size:.875rem}th,td{font-size:.875rem;padding:10px 6px}h1{margin-top:32px}}
</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>Four working interfaces, refined.</h1>
<p class="lead">The same complete native workspaces, before and after. Every image opens at its original captured size.</p>
<nav aria-label="Products"><a href="#stillwork-start">Stillwork</a><a href="#manri-entry">MANRI</a><a href="#morrow-reference">Morrow Press</a><a href="#frame-desktop">Frame Studio</a></nav>
<table><thead><tr><th>Product</th><th>Desktop / phone checks</th><th>Native outcome</th></tr></thead><tbody>
<tr><td>Stillwork</td><td>24 / 24</td><td>Complete conversation, replies, original image, long document and pending draft retained.</td></tr>
<tr><td>MANRI</td><td>33 / 33</td><td>Complete client JSON, app-produced EML, original images, photographer history and pending arrangements retained.</td></tr>
<tr><td>Morrow Press</td><td>22 / 22</td><td>Six jobs, six original SVGs and all saved and pending production values retained.</td></tr>
<tr><td>Frame Studio</td><td>26 / 26</td><td>Nine works, original images, metadata, order, settings and unrelated pending work retained.</td></tr>
</tbody></table>
<p>The eight final candidate flows total 210 checks, with zero axe findings and page errors in those cases. Results come from the recorded final run for each product. Each final candidate matches the published overlay; the paired baseline uses the exact f1 source.</p>
<p>Morrow’s desktop 200% run recorded a partly obscured notes field in its final screenshot. The original measurement and screenshot remain in the handoff; a separate native-scroll observation is recorded with its own result.</p>
<p>The earlier fresh-context review scored the previous five-product inputs independently. These implementation checks and images carry no replacement review score.</p>
<p class="actions"><a href="'''+source_url+'''docs/reviews/v08/ordinary-evolution-238/HANDOFF.md">Full source, native results and all attempts</a><a href="'''+source_url+'''docs/reviews/v08/ordinary-cold-224/PHASE1-SEALED.md">Sealed previous review</a></p>
'''+''.join(sections)+'''
<section><h2>Use the refined interfaces.</h2><p class="actions"><a href="../../../demo/?scene=inbox&amp;mode=after">Stillwork</a><a href="../../../studies/plain-brief-photography/">MANRI</a><a href="../../../studies/morrow-press/">Morrow Press</a><a href="../../../studies/frame-studio/">Frame Studio</a></p></section>
</main></body></html>'''
assert not (DOC/'index.html').exists()
(DOC/'index.html').write_text(page)
posters={
 'morrow':EV/'runtime-3-morrow-desktop/after-morrow-1440/01-full-print-job.jpg',
 'frame':EV/'runtime-1-other-products/after-frame-1440/01-first-workspace.jpg',
 'photography':EV/'runtime-2-other-products/after-photography-1440/01-home-first.jpg',
 'stillwork':EV/'runtime-2-stillwork/after-stillwork-1440/02-full-conversation.jpg',
}
target=ROOT/'docs/work/assets/ordinary-238'
assert not target.exists()
target.mkdir()
work=ROOT/'docs/work/index.html'
old=work.read_text()
new=old
for key,source in posters.items():
 dest=target/(key+'-1440.jpg')
 shutil.copy2(source,dest)
 assert source.read_bytes()==dest.read_bytes()
 token='assets/ordinary-223/'+key+'-stable-1440.jpg'
 assert new.count(token)==1,token
 new=new.replace(token,'assets/ordinary-238/'+dest.name)
assert work.read_text()==old
work.write_text(new)
(EV/'gallery-publication.json').write_text(json.dumps({'pairs':records,'copiedOriginals':20,'posters':{k:str(v.relative_to(ROOT)) for k,v in posters.items()},'checks':210,'freshReviewScore':None},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'pairs':len(pairs),'posters':4,'sourceImagesUnmodified':True}))
