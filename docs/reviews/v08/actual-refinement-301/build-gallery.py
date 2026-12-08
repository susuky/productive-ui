from pathlib import Path
import json,shutil,html
root=Path('/home/nvidia/ping/productive-ui')
D=root/'docs/reviews/v08/actual-refinement-301'
E=root/'evidence/v08/actual-refinement-301'
assets=D/'assets';assets.mkdir(exist_ok=True)
before=json.loads((E/'before-qualified-matched-layouts.json').read_text())['cases']+json.loads((E/'before-qualified-spacing200.json').read_text())
after=json.loads((E/'after-final-matched-layouts.json').read_text())['cases']+json.loads((E/'after-final-spacing200.json').read_text())
key=lambda x:x['name'].replace('before-qualified-','').replace('after-final-','')
bm={key(x):x for x in before};am={key(x):x for x in after}
assert bm.keys()==am.keys()
pairs=[]
for k in bm:
 b,a=bm[k],am[k]
 for item in (b,a):
  source=E/item['screenshot'];assert source.is_file(),source
  shutil.copy2(source,assets/source.name)
 pairs.append({'case':k,'before':b,'after':a})
metrics=[]
for pair in pairs:
 b,a=pair['before']['metrics'],pair['after']['metrics']
 if 'workout' not in pair['case']:continue
 def weight(m):return (m.get('firstWeight') or {}).get('rect',{}).get('y',m.get('firstWeightY'))
 by,ay=weight(b),weight(a)
 metrics.append({'case':pair['case'],'beforeFirstWeightY':by,'afterFirstWeightY':ay,'differencePx':None if by is None or ay is None else round(ay-by,2)})
(E/'layout-comparison.json').write_text(json.dumps({'cases':len(pairs),'pairedSameOriginalInput':True,'originalNativeParity':'baseline-native-original-parity.json','workoutGeometry':metrics},indent=2))
rows=''.join('<tr><th>'+html.escape(m['case'])+'</th><td>'+str(round(m['beforeFirstWeightY'],1))+'</td><td>'+str(round(m['afterFirstWeightY'],1))+'</td><td>'+str(m['differencePx'])+'</td></tr>' for m in metrics if m['beforeFirstWeightY'] is not None)
figures=[]
for pair in pairs:
 b,a=pair['before'],pair['after'];m=a['metrics']
 def figure(item,label):
  name=Path(item['screenshot']).name
  return '<figure><figcaption>'+label+'</figcaption><a href="assets/'+html.escape(name)+'"><img loading="lazy" src="assets/'+html.escape(name)+'" alt="'+html.escape(label+' '+pair['case'])+'"></a></figure>'
 figures.append('<section id="'+html.escape(pair['case'])+'"><h2>'+html.escape(pair['case'])+'</h2><p class="method">'+html.escape(a['method'])+' · '+str(m['innerWidth'])+' × '+str(m['innerHeight'])+' CSS px · DPR '+str(m['dpr'])+'</p><div class="pair">'+figure(b,'Before — candidate 294')+figure(a,'After — candidate 301')+'</div></section>')
page='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Training Atlas — same-data interface comparison</title><style>
:root{color-scheme:light;font-family:ui-sans-serif,system-ui,sans-serif;color:#202923;background:#f4f3ed}
*{box-sizing:border-box}body{margin:0}main{max-width:1440px;margin:auto;padding:40px 24px 80px}header{max-width:900px;padding-bottom:28px;border-bottom:1px solid #c4cbc2}
h1{font-size:clamp(2rem,5vw,3.7rem);letter-spacing:-.045em;line-height:1.08;margin:12px 0 20px}h2{font-size:1.4rem;letter-spacing:-.02em;overflow-wrap:anywhere}
p{line-height:1.6}a{color:#176d4d;text-underline-offset:.2em}nav{display:flex;gap:10px 24px;flex-wrap:wrap}
section{padding-top:32px;margin-top:32px;border-top:1px solid #c4cbc2}.pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;align-items:start}
figure{margin:0;min-width:0}figcaption{font-weight:650;padding:10px 0}img{display:block;max-width:100%;height:auto;border:1px solid #c4cbc2;border-radius:6px;background:#0e181c}
.method{color:#586459;font-size:.875rem}table{border-collapse:collapse;max-width:100%;font-size:.9rem}th,td{text-align:left;border-bottom:1px solid #c4cbc2;padding:9px 12px}th:first-child{overflow-wrap:anywhere}td{font-variant-numeric:tabular-nums}
.table-wrap{overflow:auto}summary{min-height:44px;display:flex;align-items:center;cursor:pointer}
@media(max-width:680px){main{padding:24px 16px 60px}.pair{grid-template-columns:minmax(0,1fr)}section{padding-top:20px;margin-top:20px}h1{font-size:1.8rem}}
</style></head><body><main><header><p>Productive UI · Training Atlas</p><h1>Training Atlas: before &amp; after.</h1><p>108 records, three original attachments, one unfinished plan. Identical starting data; open any image at its original size.</p><nav><a href="#today-1440">Today</a><a href="#workout-1440">Workout</a><a href="#workout-320">320 px</a><a href="#workout-320-spacing200">Text 200%</a><a href="#workout-chrome200">Chrome 200%</a><a href="README.md">Methods</a></nav></header><section><h2>First weight field</h2><p>Distance from the top of the viewport, in CSS pixels. Negative differences bring the first editable weight upward. Other controls, full text, original values, and restoration are checked separately in the native evidence.</p><details><summary>All workout measurements</summary><div class="table-wrap"><table><thead><tr><th>Condition</th><th>Before</th><th>After</th><th>Difference</th></tr></thead><tbody>'''+rows+'''</tbody></table></div></details></section>'''+''.join(figures)+'''</main></body></html>'''
start=page.index('<section><h2>First weight field</h2>');end=page.index('</section>',start)+len('</section>');measurements=page[start:end];page=page[:start]+page[end:];page=page.replace('</main>',measurements+'</main>');page=page.replace('padding:40px 24px 80px','padding:24px 24px 80px').replace('header{max-width:900px;padding-bottom:28px;border-bottom:1px solid #c4cbc2}','header{max-width:none;padding-bottom:8px}').replace('font-size:clamp(2rem,5vw,3.7rem)','font-size:clamp(1.8rem,3vw,2.5rem)').replace('section{padding-top:32px;margin-top:32px','section{padding-top:18px;margin-top:20px');(D/'index.html').write_text(page)
print(json.dumps({'pairs':len(pairs),'images':len(list(assets.glob('*.png'))),'htmlBytes':len(page.encode()),'metricExamples':metrics[:2]}))
