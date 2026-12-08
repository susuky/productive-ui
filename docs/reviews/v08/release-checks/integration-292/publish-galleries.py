from pathlib import Path
import re,json,shutil,html
root=Path('/home/nvidia/ping/productive-ui')
receipt=[]
for folder in ['shoe-refinement-281','ordinary-refinement-284']:
 d=root/'docs/reviews/v08'/folder
 source=d/'GALLERY.html'
 content=source.read_text()
 copied={}
 def rewrite(m):
  value=m.group(2)
  if value.startswith(('http:','https:','data:','#')):return m.group(0)
  plain=value.split('#')[0].split('?')[0]
  target=(source.parent/plain).resolve()
  if target.is_file() and target.suffix.lower() in {'.png','.jpg','.jpeg','.webp','.txt','.pdf'}:
   if target not in copied:
    dest=d/'gallery'/f'{len(copied)+1:03d}-{target.name}'
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(target,dest)
    copied[target]=dest.relative_to(d).as_posix()
   return m.group(1)+copied[target]+m.group(3)
  return m.group(0)
 content=re.sub(r'''((?:src|href)=["'])([^"']+)(["'])''',rewrite,content)
 if not re.search(r'<meta[^>]+name=["\']robots',content,re.I):content=re.sub(r'(<html[^>]*>)',r'\1<meta name="robots" content="noindex,follow">',content,count=1)
 (d/'index.html').write_text(content)
 receipt.append({'gallery':str((d/'index.html').relative_to(root)),'original':str(source.relative_to(root)),'copiedNativeFiles':len(copied),'rawFilesUnchanged':True})
d=root/'docs/reviews/v08/cue-refinement-295';e=root/'evidence/v08/cue-refinement-295'
report=json.loads((e/'visual-native-3/report.json').read_text())
frames=[];metrics=[]
for item in report['cases']:
 if item['label']!='before':continue
 suffix=item['id'].removeprefix('before-')
 after=next(x for x in report['cases'] if x['id']=='after-'+suffix)
 imgs=[]
 for label in ['before','after']:
  name=label+'-'+suffix
  for ext in ['.png','.txt']:
   dest=d/'gallery'/(name+ext);dest.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(e/'visual-native-3'/(name+ext),dest)
  imgs.append(f'<figure><figcaption>{label.title()}</figcaption><a href="gallery/{name}.png"><img loading="lazy" src="gallery/{name}.png" alt="{label.title()} — {html.escape(suffix)}"></a><a class="record" href="gallery/{name}.txt">Complete visible text</a></figure>')
 title=('Empty workspace · ' if item['empty'] else 'Complete venue work · ')+str(item['width'])+' px'+(' · text 200%' if item['text200'] else '')
 frames.append('<section><h2>'+title+'</h2><div class="pair">'+''.join(imgs)+'</div></section>')
 if not item['empty']:
  a=item['geometry']['firstPending']['y'];b=after['geometry']['firstPending']['y'];metrics.append({'condition':title,'beforeY':a,'afterY':b})
style='''*{box-sizing:border-box}html{background:#f3f2eb;color:#172d2d;font-family:system-ui,sans-serif}body{margin:0}main{max-width:1380px;margin:auto;padding:32px 24px 64px}header{max-width:960px;margin-bottom:32px;border-bottom:2px solid;padding-bottom:24px}h1{font-size:clamp(32px,5vw,60px);letter-spacing:-.04em;line-height:1.05;margin:16px 0}p{line-height:1.6}a{color:inherit;text-underline-offset:3px}section{padding:28px 0;border-top:1px solid #a3b0a0}h2{font-size:20px;line-height:1.4}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}figure{margin:0;min-width:0}figcaption{font-weight:700;margin-bottom:10px}img{display:block;max-width:100%;height:auto;border:1px solid #c8d0bd;background:white}.record{display:inline-block;margin-top:12px}.metrics{overflow:auto}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:12px 16px 12px 0;border-bottom:1px solid #c8d0bd}nav{display:flex;flex-wrap:wrap;gap:16px}@media(max-width:700px){main{padding:24px 16px}.pair{grid-template-columns:1fr}h2{font-size:18px}}'''
rows=''.join('<tr><td>'+html.escape(x['condition'])+'</td><td>'+f"{x['beforeY']:.2f}"+'</td><td>'+f"{x['afterY']:.2f}"+'</td></tr>'for x in metrics)
page='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Cue Desk — complete-work comparison</title><style>'+style+'</style></head><body><main><header><a href="../../../work/">Productive UI · working projects</a><h1>The next cue, in view.</h1><p>The complete venue records, tasks, notes, history and drafts stay intact. The working view puts unfinished tasks first and keeps context and editing in the existing header.</p><nav><a href="HANDOFF.md">Changes and native operation</a><a href="source.patch">Source patch</a><a href="review-source/a/">Open the candidate</a></nav></header><div class="metrics"><table><thead><tr><th>First unfinished task</th><th>Before · y px</th><th>After · y px</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+''.join(frames)+'</main></body></html>'
(d/'index.html').write_text(page)
(e/'matched-metrics.json').write_text(json.dumps({'source':'visual-native-3/report.json','metrics':metrics,'method':'Actual native viewport screenshots; original complete input; CSS viewport held fixed for per-element computed text doubling; DPR1; first pending checkbox top measured from page top.'},indent=2)+'\n')
receipt.append({'gallery':str((d/'index.html').relative_to(root)),'pairs':len(frames),'nativeFrames':len(frames)*2,'rawFilesUnchanged':True})
(root/'evidence/v08/release-checks/integration-292/published-galleries.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps(receipt))
