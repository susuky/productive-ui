"""Publish original reservation-history comparisons from native256 operations."""
from pathlib import Path
from PIL import Image
import html,json,re,shutil
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/borrowed-refinement-256';E=R/'evidence/v08/borrowed-refinement-256'
target=D/'assets';assert not target.exists();target.mkdir()
sections=[];pairs=[]
for w,h in [(1440,960),(390,844),(320,568)]:
 figs=[];row={'width':w,'height':h}
 for phase,variant,prefix in [('before','before','002-cancel-cold-restore-first-loss'),('after','candidate','004-cancel-cold-restore-retention')]:
  source=E/variant/'captures'/f'{prefix}-history-{w}.jpg'
  with Image.open(source) as im:assert im.size==(w,h)
  dest=target/f'{phase}-history-{w}.jpg';shutil.copy2(source,dest);row[phase]=str(source.relative_to(R))
  figs.append('<figure><figcaption>'+phase.title()+' · '+str(w)+' × '+str(h)+'</figcaption><a href="assets/'+dest.name+'"><img src="assets/'+dest.name+'" width="'+str(w)+'" height="'+str(h)+'" alt="Borrowed cancellation history, '+phase+' at'+str(w)+' pixels" loading="lazy"></a></figure>')
 pairs.append(row);sections.append('<section id="history-'+str(w)+'"><h2>Reservation history · '+str(w)+' px</h2><div class="pair '+('phone' if w<600 else '')+'">'+''.join(figs)+'</div></section>')
style=re.search(r'<style>([\s\S]*?)</style>',(R/'docs/reviews/v08/ordinary-polish-254/index.html').read_text()).group(1)
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Borrowed reservation history — Productive UI256 native comparisons</title><meta name="description" content="The same complete reservations before and after cancellation, an ordinary next edit, cold/offline reopening and native export and restore. Three original matched views.">
<meta name="robots" content="noindex,follow"><link rel="canonical" href="https://susuky.github.io/productive-ui/reviews/v08/borrowed-refinement-256/">
<link rel="stylesheet" href="../../../site.css"><style>'''+style+'''</style></head><body><main>
<header><a href="../../../work/">Productive UI · The work</a><a href="../../../evidence/">Evidence</a></header>
<h1>Borrowed · Reservation history</h1><p class="lead">Original and corrected details stay with the cancelled reservation.</p>
<nav aria-label="Compared viewports"><a href="#history-1440">Desktop</a><a href="#history-390">Phone</a><a href="#history-320">Narrow phone</a><a href="../../../studies/borrowed-workshop/candidate-v2/">Use the ledger</a></nav>
'''+''.join(sections)+'''
<section><h2>Complete records across the next action</h2><p>Before: cancellation followed by an ordinary tool edit loses the original phone, corrected phone and reservation ID. After: existing history retains the complete original and corrected reservation through the same next edit, full browser/server restart, offline navigation, native export into a fresh profile and another edit.</p>
<p>All69 native business-data comparisons pass, including the second ordered reservation, correction and handoff Undo, a legacy reservation, completed-loan history and untouched neighboring tools. Native inputs,37 exports, source and initial outcomes remain in the report. The additional previous-name rendering refinement keeps the existing disclosure and adds the prior name when it changed.</p>
<div class="actions"><a href="HANDOFF.md">Complete implementation and native results</a><a href="candidate.patch">Two-file source patch</a><a href="native-comparison.json">Exact original and corrected records</a></div></section>
</main></body></html>'''
(D/'index.html').write_text(page)
(E/'gallery-publication.json').write_text(json.dumps({'complete':True,'nativePairs':pairs,'screenshotsUnedited':True,'captureBasis':'Completed reservation lifecycle before the conditional previous-name rendering addendum; these records keep the same person name.'},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'complete':True,'nativePairs':3,'originalImages':6}))
