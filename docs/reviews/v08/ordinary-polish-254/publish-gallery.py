"""Publish five unedited native pairs from the completed254 package."""
from pathlib import Path
from PIL import Image
import html,json,re,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/ordinary-polish-254'
E=R/'evidence/v08/ordinary-polish-254'
I=R/'evidence/v08/release-checks/integration-251'
source=json.loads((D/'source-map.json').read_text())
labels={'manri-hero':('MANRI · Family portrait','The original photograph retains the people and their expressions.'),
'manri-header':('MANRI · Next inquiry','The existing studio header opens a new inquiry or continues an unfinished draft.'),
'stillwork-workspace':('Stillwork · First conversation','The message and its contact information share one working sheet.'),
'stillwork-viewer':('Stillwork · Original image','A visible44px close control keeps its focus return and keyboard behavior.'),
'morrow-copies':('Morrow · Copies','Compare sits beside the quantity input with a complete touch target.')}
order=['manri-hero','manri-header','stillwork-workspace','stillwork-viewer','morrow-copies']
pairs={p['name']:p for p in source['pairedCaptures']}
sections=[]
for name in order:
 row=pairs[name];figures=[]
 for phase in ['before','after']:
  original=R/row[phase];image=D/'images'/f'{name}-{phase}.jpg'
  assert original.read_bytes()==image.read_bytes()
  with Image.open(image) as im:w,h=im.size
  assert (w,h)==(row['viewport']['width'],row['viewport']['height'])
  figures.append('<figure><figcaption>'+phase.title()+' · '+str(w)+' × '+str(h)+'</figcaption><a href="images/'+image.name+'"><img src="images/'+image.name+'" width="'+str(w)+'" height="'+str(h)+'" alt="'+html.escape(labels[name][0]+' — '+phase)+'" loading="lazy"></a></figure>')
 sections.append('<section id="'+name+'"><h2>'+labels[name][0]+'</h2><p>'+labels[name][1]+'</p><div class="pair '+('phone' if w<600 else '')+'">'+''.join(figures)+'</div></section>')
style=re.search(r'<style>([\s\S]*?)</style>',(R/'docs/reviews/v08/material-refinement-249/index.html').read_text()).group(1)
style+='\nh1{max-width:none;font-size:clamp(2rem,4vw,3rem);line-height:1.1;margin:2rem 0 1rem}.lead{margin:0 0 1.25rem}nav{margin-bottom:1.5rem}section>p{max-width:52rem}.pair.phone{max-width:820px}section{padding-top:1.5rem}\n'
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MANRI, Stillwork and Morrow — Productive UI254 native comparisons</title>
<meta name="description" content="Five original before-and-after pairs: family portrait composition, next inquiry, a focused working form, visible original-image controls and usable print quantity comparison.">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-254/">
<link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>MANRI · Stillwork · Morrow</h1><p class="lead">Five matched views. The same records and original images.</p>
<nav aria-label="Compared products"><a href="#manri-hero">MANRI</a><a href="#stillwork-workspace">Stillwork</a><a href="#morrow-copies">Morrow</a><a href="HANDOFF.md">Complete native results</a></nav>
'''+''.join(sections)+'''
<section><h2>Measured changes</h2><table><thead><tr><th>Control or view</th><th>Before</th><th>After</th></tr></thead><tbody>
<tr><td>Stillwork original-image close contrast</td><td>1.62:1</td><td>10.91:1</td></tr>
<tr><td>Stillwork desktop close target</td><td>32 ×32 px</td><td>44 ×44 px</td></tr>
<tr><td>Morrow Compare target</td><td>54.14 ×24 px</td><td>74.66 ×47.38 px</td></tr>
<tr><td>MANRI phone family photograph</td><td>343.22 ×149.22 px</td><td>343.22 ×257.41 px</td></tr>
<tr><td>MANRI portfolio action top</td><td>419.22 px</td><td>407.55 px</td></tr>
</tbody></table><p>Native work preserves two complete records per product, original attachments, subsequent edits and offline reopening. The complete report retains every initial runner error and correction, all91 raw captures and separate keyboard, touch and enlarged-text observations.</p>
<div class="actions"><a href="HANDOFF.md">Implementation and native results</a><a href="source.patch">Nine-file patch</a><a href="README.md">Matched-image sources</a></div></section>
</main></body></html>'''
assert not (D/'index.html').exists()
(D/'index.html').write_text(page)
(I/'gallery-254-publication.json').write_text(json.dumps({'complete':True,'pairs':source['pairedCaptures'],'screenshotsCopiedUnedited':True,'publicPatch':'docs/reviews/v08/ordinary-polish-254/source.patch'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'nativePairs':5,'publicIndex':str((D/'index.html').relative_to(R))}))
