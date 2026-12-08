from pathlib import Path
import json,shutil,html
from PIL import Image
base=Path('docs/reviews/v08/cue-shoe-refinement-310')
out=base/'gallery-303';out.mkdir(exist_ok=True)
origin=Path('evidence/v08/cue-refinement-303')
assets=out/'assets';assets.mkdir(exist_ok=True)
links=[]
def retain(rel):
 source=origin/rel;dest=assets/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source,dest)
 links.append({'source':str(source),'copy':str(dest),'bytes':source.stat().st_size})
 return 'assets/'+str(rel)
style='body{font:16px/1.6 system-ui,sans-serif;background:#f2f3ed;color:#20372d;margin:0}main{max-width:1440px;margin:auto;padding:32px}h1{margin:0}h2{margin:36px 0 16px}p{max-width:82ch}a{color:#315b3d}.pair{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-bottom:30px}figure{margin:0;background:#fff;padding:12px;border:1px solid #bdc7b5}img{display:block;max-width:100%;height:auto;max-height:850px;object-fit:contain;object-position:top;margin:auto}figcaption{font-weight:650;margin:4px 0 12px}table{border-collapse:collapse;width:100%;background:white}td,th{padding:10px;border:1px solid #becab5;text-align:left;overflow-wrap:anywhere}code{overflow-wrap:anywhere}summary{cursor:pointer;padding:12px;background:#e0e7d8}@media(max-width:650px){main{padding:16px}.pair{grid-template-columns:1fr}}'
parts=['<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cue 303 archived gallery</title><style>'+style+'</style><main><h1>Cue 303 · Archived gallery</h1><p>The completed 303 before/after images and native downloads are collected here as complete copies of the original evidence. Source locations, first failures and native reports are retained. This index is owned by 310; the original 303 files are unchanged.</p><p>The final comparison comes from visual-native-3. Both sides use the same complete original shows, drafts, full text and history.</p>']
ids=['empty-1440','empty-320-text200','1440','390','320','390-text200','320-text200','editor-1440-first','editor-1440-notes','editor-390-first','editor-390-notes','editor-320-first','editor-320-notes','editor-390-text200-first','editor-390-text200-notes','editor-320-text200-first','editor-320-text200-notes']
for case in ids:
 parts.append('<h2>'+html.escape(case)+'</h2><div class="pair">')
 for version in ['before','after']:
  rel=Path('visual-native-3')/(version+'-'+case+'.png')
  if (origin/rel).exists():
   url=retain(rel);parts.append('<figure><figcaption>'+version+'</figcaption><a href="'+url+'"><img loading="lazy" src="'+url+'"></a></figure>')
 parts.append('</div>')
parts.append('<h2>Native downloads and completed events</h2><table><tr><th>Step</th><th>Original bytes</th><th>Complete native file</th></tr>')
for folder in ['visual-native-3','flow-native-1']:
 report=json.loads((origin/folder/'report.json').read_text())
 for export in report.get('exports',[]):
  event=export['event']; rel=Path(event['filePath'].split('evidence/v08/cue-refinement-303/')[1]);url=retain(rel)
  parts.append('<tr><td>'+html.escape(folder+' / '+export['label'])+'</td><td>'+str(export['bytes'])+'</td><td><a href="'+url+'">cue-desk-work.json</a><br><code>Browser.downloadProgress: '+html.escape(event['state'])+'</code></td></tr>')
parts.append('</table><p>The 303 flow report retains whole Chrome/server cold offline reopening, the first empty-profile restore, a genuine complete new show and task, and the final second empty-profile restore.</p><h2>Original workflow images</h2>')
for file in sorted((origin/'flow-native-1').glob('*.png')):
 url=retain(file.relative_to(origin));parts.append('<figure><figcaption>'+html.escape(file.stem)+'</figcaption><a href="'+url+'"><img loading="lazy" src="'+url+'"></a></figure>')
parts.append('<h2>Original reports and first failures</h2><ul>')
for folder in ['visual-native-1','visual-native-2','visual-native-3','flow-native-1']:
 for name in ['report.json','events.jsonl']:
  f=origin/folder/name
  if f.exists():url=retain(f.relative_to(origin));parts.append('<li><a href="'+url+'">'+html.escape(folder+'/'+name)+'</a></li>')
parts.append('</ul><p>visual-native-1/2 retain the first attempts. visual-native-2 stopped at the observed baseline addition of key/saved draft fields. visual-native-3 completed the comparison with the same original business values; its candidate retained the exact original payload.</p><p><a href="source-index.json">Complete source index</a></p></main></html>')
(out/'index.html').write_text(''.join(parts))
(out/'source-index.json').write_text(json.dumps(links,ensure_ascii=False,indent=2))
e=Path('evidence/v08/cue-shoe-refinement-310')
for label in ['cue-route-sheet-1440','cue-route-board-1440']:
 im=Image.open(e/(label+'.viewport.png'));im.resize((432,300)).save(e/(label+'-thumbnail.png'))
print('303 gallery files',len(links),'retained bytes',sum(x['bytes'] for x in links))
