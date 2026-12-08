"""Publish the original material249 screenshots and measured content geometry."""
from pathlib import Path
from PIL import Image
import html,json,re,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/material-refinement-249'
E=R/'evidence/v08/material-refinement-249'
target=D/'assets';assert not target.exists()
pairs=[]
for product,title in [('pickup','Pickup desk'),('pottery','Course studio')]:
 for width in [1440,390,320]:
  before=E/'replay-2'/f'before-{product}-{width}-first.jpg'
  after=E/('container-refinement' if width==320 else 'replay-2')/(f'candidate-{product}-{width}-normal-first.jpg' if width==320 else f'candidate-{product}-{width}-first.jpg')
  pairs.append({'id':f'{product}-{width}','title':title+' · '+str(width)+' px','before':before,'after':after,'beforeLabel':'Before','afterLabel':'Final candidate'})
pairs.extend([
 {'id':'pickup-320-enlarged','title':'Pickup desk · 320 px, doubled text','before':E/'container-refinement/pre-container-pickup-320-2x-fixed-root-first.jpg','after':E/'container-refinement/candidate-pickup-320-2x-fixed-root-first.jpg','beforeLabel':'Before final typography refinement','afterLabel':'Final candidate'},
 {'id':'course-320-editor','title':'Course editor · 320 px, doubled text','before':E/'replay-1/candidate-pottery-320-2x-root-editor-controls.jpg','after':E/'container-refinement/candidate-pottery-320-2x-root-editor-controls.jpg','beforeLabel':'First observed clipping failure','afterLabel':'Final candidate'}
])
for pair in pairs:
 for phase in ['before','after']:
  assert pair[phase].is_file()
  with Image.open(pair[phase]) as im:pair[phase+'Size']=im.size
 assert pair['beforeSize']==pair['afterSize'],pair['id']
target.mkdir()
source=(R/'docs/reviews/v08/ordinary-refinement-246/index.html').read_text()
style=re.search(r'<style>([\s\S]*?)</style>',source).group(1)
style+='\n@media(max-width:640px){.pair.phone{grid-template-columns:minmax(0,1fr) minmax(0,1fr);max-width:none;gap:10px}.pair.phone figcaption{font-size:.75rem}.pair.phone img{border-width:1px}}\n'
sections=[];published=[]
for pair in pairs:
 width,height=pair['afterSize'];figures=[]
 for phase in ['before','after']:
  name=pair['id']+'-'+phase+'.jpg';shutil.copy2(pair[phase],target/name)
  figures.append('<figure><figcaption>'+html.escape(pair[phase+'Label'])+' · '+str(width)+' × '+str(height)+'</figcaption><a href="assets/'+name+'"><img src="assets/'+name+'" width="'+str(width)+'" height="'+str(height)+'" alt="'+html.escape(pair['title']+', '+pair[phase+'Label'])+'" loading="lazy"></a></figure>')
 sections.append('<section id="'+pair['id']+'"><h2>'+html.escape(pair['title'])+'</h2><div class="pair'+(' phone' if width<600 else '')+'">'+''.join(figures)+'</div></section>')
 published.append({'id':pair['id'],'width':width,'height':height,'before':str(pair['before'].relative_to(R)),'after':str(pair['after'].relative_to(R)),'beforeLabel':pair['beforeLabel'],'afterLabel':pair['afterLabel']})
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Working content comes first — Productive UI material249</title>
<meta name="description" content="Native before-and-after material previews with complete authored records, real selection and editing. Eight original comparison pairs at desktop, phone and doubled text.">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/material-refinement-249/">
<link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>Working content comes first.</h1><p class="lead">The same three records. A preview you can actually select and edit.</p>
<nav aria-label="Compared previews"><a href="#pickup-1440">Pickup desk</a><a href="#pottery-1440">Course studio</a><a href="#pickup-320-enlarged">Doubled text</a><a href="#results">Measured results</a></nav>
'''+''.join(sections)+'''
<section id="results"><h2>More work in the first frame.</h2>
<table><thead><tr><th>Pickup viewport</th><th>First record top</th><th>Detail top</th><th>Complete records in view</th></tr></thead><tbody>
<tr><td>1440 × 1000</td><td>357.61 → 157.78 px</td><td>303.83 → 104.00 px</td><td>3 → 3</td></tr>
<tr><td>390 × 844</td><td>482.91 → 130.09 px</td><td>759.33 → 397.69 px</td><td>3 → 3</td></tr>
<tr><td>320 × 640</td><td>535.41 → 130.09 px</td><td>820.31 → 397.69 px</td><td>1 → 3</td></tr>
</tbody></table>
<p>Native keyboard selection changes the selected complete record. Edit, cancel, apply, neighboring selection and return operate the actual preview. Reload restores the authored examples. At320 px with doubled text, complete ten-digit phone numbers now fit on one line and original record titles use two lines.</p>
<p>The main replay retains14 baseline observations and14 candidate journeys, plus36 candidate interface audits. The final typography replay adds20 matched observations and20 candidate audits; all pass with zero axe violations and page errors. Every original failed attempt remains in the report.</p>
<div class="actions"><a href="HANDOFF.md">Complete handoff and original evidence</a><a href="source.patch">Four-file source patch</a><a href="container-refinement-observations.md">Doubled-text observations</a></div>
</section></main></body></html>
'''
(D/'index.html').write_text(page)
(E/'gallery-publication.json').write_text(json.dumps({'complete':True,'nativePairs':published,'screenshotsCopiedUnedited':True},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'nativePairs':len(published),'originalImages':2*len(published)}))
