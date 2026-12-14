#!/usr/bin/python3
from pathlib import Path
import json,sys
from collections import Counter
from xml.etree import ElementTree as ET
d=Path(sys.argv[1] if len(sys.argv)>1 else 'records')
def nd(name):return [json.loads(i) for i in (d/name).read_text().splitlines()]
all_events=nd('events.ndjson')
events=all_events[:next(j for j,x in enumerate(all_events) if x.get('k')=='launch' and '/inputs/svg-palettes/app/dist/editor' in x.get('root',''))]
reads={r['file']:r for r in nd('new-chromium-readback.ndjson')}
snap={x['label']:x['obj'] for x in all_events if x['k']=='snapshot'}
xml=json.loads((d/'independent-xml.json').read_text())
native={e['name']:e['title'] for e in events if e['k']=='saved' and e['name'].endswith('.svg')}
separate={k:json.loads((d/(k+'.json')).read_text()) for k in ['n3-button','n3-key','baseline-n3']}
for k in ['n3-button','n3-key']: native[k+'.svg']=separate[k]['saved']
rows={}
for name,suggested in native.items():
 a=xml[name];r=reads[name];reader=r['data']
 original=ET.fromstring(reader['xml'])
 differences=[]
 for i,g in a['elements'].items():
  t=original.find(".//*[@id='"+i+"']")
  if t is None:
   differences.append([i,'missing']);continue
  for k in ['x','y','width','height','rx','ry','cx','cy','fill','stroke','transform','text','dy']:
   if k not in g:continue
   actual=''.join(t.itertext()) if k=='text' else t.get(k)
   if g[k]!=actual:differences.append([i,k,g[k],actual])
 rows[name]={'suggested':suggested,'render96':a['pixels'],'layers':a['layers'],'duplicateIds':a['duplicates'],'invalid':a['bad'],'freshChromium':r['version'],'size':reader['size'],'viewport':r['size'],'reopened':reader['title'],'errors':r['errors'],'differences':differences}
def brief(k):
 s=snap[k];return {'history':[s['u'],s['r']],'selected':s['selected'],'focus':s['focus'],'doc':s['doc']}
def chain(k):
 a=snap[k];return [a['u'],a['r'],a['attr']['jade']['x'],a['attr']['jade']['fill'],snap[k+'-colors']]
series=['P'+str(j) for j in [1,2,3,4]]+['P4-nochange','P5-same','P6']+['P-U'+str(j) for j in range(5,-1,-1)]+['P-R'+str(j) for j in range(1,7)]
num={}
for stem,field,v in [
 ('U1','width',89.375),('U2','height',11.43*96/25.4),('U3','x',.59*96/2.54),('U4','y',.125*96),('U5','width',58.5*96/72),('U6','height',3.125*16),('U7','width',240*.375),
 ('N1','y',.175*96),('N2','width',14.55*96/25.4+1),('N3','height',.85*96/2.54-1),('N4','width',14.55*96/25.4+1),('N5','x',-.625),('N6','x',-1.625),('N7','x',0),('N8','height',.85*96/2.54),('N9','height',.523),('N10','width',.782),('N11','width',0),('base-mm','rx',3.175*96/25.4)
]+[('C'+str(i),'rx',v) for i,v in enumerate([8.125,7.25,2.54*96/25.4,.34*96/2.54,.105*96,8.25*96/72,.625*16,.05*240,7.75,11.125,.35,.42,999.9,999.83,999.83],1)]:
 i='freshMint' if stem=='base-mm' else 'jade'
 def value(k):return float(snap[stem+'-'+k]['attr'][i][field])
 def u(k):return snap[stem+'-'+k]['u']
 f=float(xml[stem+'.svg']['elements'][i][field])
 n=u('set')-u('pre');ok=abs(value('set')-v)<1e-7 and abs(f-v)<=.005001
 if stem in ('N4','U4','N8','C15'):ok=ok and n==0
 else:ok=ok and n==1 and value('u')==value('pre') and value('r')==value('set')
 num[stem]=dict(field=field,expected=v,screen=value('set'),file=f,delta=n,history=[s for s in ['pre','set','u','r'] if stem+'-'+s in snap],ok=ok)
text_cases={k:brief(k) for k,a in snap.items() if isinstance(a,dict) and 'focus' in a and ('text'==a['focus'][0] or k.startswith(('canvas-','tb-')))}
palettes={e['name']:json.loads((d/e['name']).read_text()) for e in events if e['k']=='saved' and e['name'].endswith('.json')}
summary={'fixedAt':'2026-12-14T02:42:37.710447Z','result':'FAIL' if not num['N3']['ok'] or separate['n3-button']['draft']['spin'][1] else 'PASS','firstJudgement':'PASS','blockingCase':'N3','stepComparison':separate,'nativeSvg':len(rows),'reopened':len(reads),'palettes':palettes,'ui':dict(Counter(x.get('type') for x in events if x['k']=='ui')),'screens':sum(1 for x in events if x['k']=='image'),'errors':[x for x in events if x['k'] in ['error','console']],'calibration':[x['s'].splitlines()[0] for x in events if x['k']=='test-error'],'numeric':num,'paletteTimeline':{k:chain(k) for k in series},'textAndFocus':text_cases,'byFile':rows,'upstream':{k:brief(k) for k in ['baseline-in','baseline-nav','baseline-edit','baseline-u-doc','baseline-value','baseline-radius','baseline-phone']}}
print('numbers',[(k,v) for k,v in num.items() if not v['ok']]);print('differences',[(k,v['differences'][:1]) for k,v in rows.items() if v['differences']][:10]);print({k:v for k,v in summary.items() if k in ('nativeSvg','reopened','ui','screens','errors')})
f=Path('results.json') if d.name=='records' else d/'results.json';f.write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')

