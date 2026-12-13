from pathlib import Path
from decimal import Decimal as D
import json, csv, xml.etree.ElementTree as ET, wave, array
def read(n):return json.loads(Path(n).read_text())
def record(f):return read(f/'record.json')
def save(n,v):Path(n).write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
outputs=[];sound=[];issues=[]
def check(ok,*a):
 if not ok:issues.append(a)
def parse(svg):return {x.get('id'):x.attrib for x in ET.parse(svg).iter() if x.get('id')}
def gap(parts):
 nominal=low=high=D(0)
 for part in parts:
  sign=part['direction'];scale=D(1) if part['unit']=='mm' else D('.001')
  n=sign*D(str(part['nominal']))*scale;a,b=(sign*D(str(part[x]))*scale for x in ['lower','upper'])
  nominal+=n;low+=n+min(a,b);high+=n+max(a,b)
 return nominal,low,high
for d in sorted(Path('native').glob('f??')):
 x=record(d);info=x['info'];idx=info['id'];s=x['snapshots'];row={**info,'viewport':s['original']['view'][:2],'touch':x['mobile'],'contexts':list(set(r[0] for r in x['http'])),'downloads':x['downloads']}
 check(x.get('complete') and not x.get('browserErrors') and len(row['contexts'])==2 and min(r[1] for r in x['http'])>=200 and max(r[1] for r in x['http'])<400 and all('fifth-'+idx+'/' in n['href'] for n in s.values()),idx,'context')
 if info['task']!='svg-palettes':
  sent=read(d/'sent.json');received=read(d/'received.json');cont=read(d/'continued.json');check(sent==received,idx,'received');row['freshReceipt']=sent==received
  with (d/'sent.csv').open(encoding='utf-8-sig',newline='') as f:sheet=list(csv.DictReader(f))
  row['csvRows']=len(sheet)
  if info['task']=='clearance-stack':
   raw=read('../judging/clearance-stack/clearance/assembly.json');before=gap(raw['dimensions']);raw['dimensions'][3]['nominal']=190;after=gap(raw['dimensions']);check(raw==sent and len(sheet)==5 and '0.065' in s['delta']['visible'] and 'Pier 190' in s['saved']['visible'],idx,'revised')
   for i in sheet:
    comp=next(j for j in sent['dimensions'] if j['id']==i['id']);check(i['assemblyId']==sent['id'] and i['assemblyName']==sent['name'] and all(i[k]==comp[k] for k in ['name','unit']) and all(D(i[k])==D(str(comp[k])) for k in ['direction','nominal','lower','upper']) and tuple(D(i[k]) for k in ['gap_nominal_mm','gap_min_mm','gap_max_mm'])==after and D(i['span_mm'])==gap([comp])[2]-gap([comp])[1],idx,'CSV dimension',comp['id'])
   raw['dimensions'][3]['nominal']=206;check(cont==raw,idx,'continued');row.update(gapNominalMinMaxMM=list(map(float,after)),deltaMM=list(map(float,[b-a for a,b in zip(before,after)])),continuedGap=list(map(float,gap(cont['dimensions']))),version='Pier 190',changedID='w-32',micrometres=[255,190,206])
  else:
   raw=read('../judging/meter-intervals/meter/garden.json');fix=next(v for v in raw['readings'] if v['id']=='n5');before=fix['kWh'];fix.update(kWh=435.485,note='碼頭, "B"\n重測');invalid=next(v for v in s['negative']['inputs'] if v[0]=='total');check(invalid[1]=='-1' and invalid[2] and raw==sent and len(sheet)==14 and len(raw['meters'])==4 and read(d/'restored.json')==sent,idx,'invalid and correction')
   for i in sheet:
    rec=next(y for y in sent['readings'] if y['id']==i['readingId']);name=next(t['name'] for t in sent['meters'] if t['id']==rec['meterId']);check(all(i[k]==rec[k] for k in ['meterId','at','note']) and name==i['meterName'] and D(i['kWh'])==D(str(rec['kWh'])),idx,'CSV reading',rec['id'])
   fix.update(kWh=436.485);check(cont==raw,idx,'continued');row.update(negative=invalid,meters=4,readings=14,idEdited='n5',kWh=[before,435.485,436.485,435.485])
 else:
  colors=read(d/'swatches.json');orig=parse('../inputs/svg-palettes/samples/harbor.svg');out=parse(d/'sent.svg');updated=parse(d/'continued.svg');series=[ET.fromstring(s[x]['shape']).get('fill') for x in ['original','fill','undo','redo','received','continued']]
  check(colors=={'name':'Breakwater','colors':['#256A84','#EEA335']} and series==['#E55D4F','#256A84','#E55D4F','#256A84','#256A84','#EEA335'],idx,'palette')
  for q,color in [(out,'#256A84'),(updated,'#EEA335')]:
   check(all(k in q and q[k].get('fill')==(color if k=='mainsail' else v.get('fill')) and q[k].get('stroke')==v.get('stroke') for k,v in orig.items()),idx,'SVG geometry set and color',color)
  row.update(namedPalette=colors,shape='mainsail',colorsAtOpenFillUndoRedoReceiveContinue=series,drawingObjects=len(orig))
 outputs.append(row)
for d in sorted(Path('sound').iterdir()):
 if not d.is_dir():continue
 x=record(d);s=x['snap'];idx=x['run'];ren=read(d/'renamed.json');rest=read(d/'restored.json');reop=read(d/'reopened.json');region=ren['regions'][0];source=ren.get('source',ren.get('filename'));span=region['end']-region['start'];cut=s['loaded']['duration']-s['cut']['duration']
 with wave.open(str(d/'selection.wav'),'rb') as f:
  params=f.getparams();buf=array.array('h',f.readframes(params.nframes));length=params.nframes/params.framerate;peak=max(abs(v) for v in buf)
 check(x['complete'] and not x['errors'] and s['loaded']['wave']>0 and s['playing']['playing'] and s['playing']['time']>0 and not s['paused']['playing'] and all(i[0]<400 for i in x['http']) and len([i for i in x['http'] if i[1].endswith('/shared/audiomass/piano-sample.mp3') and i[0]==200])==2,idx,'load, play and reload')
 check(source=='piano-sample.mp3' and len(ren['regions'])==1 and ren==rest==reop and 'Harbor edit'==region['name'] and not any('Rename Harbor edit' in z for z in s['deleted']['control']) and all(any('Rename Harbor edit' in z for z in s[step]['control']) for step in ['renamed','undo-region','reopened']) and s['selected']['region']==s['export']['region']==[region['start'],region['end']] and all(dl['suggested']==('Harbor-'+d.name+'.wav' if dl['name'].endswith('.wav') else 'piano-sample.mp3.regions.json') for dl in x['downloads']),idx,'markers')
 check(abs(span-cut)<.002 and s['undo-audio']['duration']==s['loaded']['duration'] and abs(length-span)<=1/params.framerate and params.framerate==44100 and params.nchannels==2 and params.sampwidth==2 and peak>0,idx,'audio length')
 sound.append({'entry':idx,'width':x['w'],'playingSeconds':s['playing']['time'],'originalDuration':s['loaded']['duration'],'cutDuration':s['cut']['duration'],'restoredDuration':s['undo-audio']['duration'],'source':source,'marker':region,'wav':{'seconds':length,'peak':peak,'frames':params.nframes,'channels':params.nchannels,'sampleRate':params.framerate,'bitsPerSample':params.sampwidth*8},'markerRoundTrip':ren==rest==reop,'downloads':x['downloads']})
check(len(outputs)==12 and len(sound)==4,'count')
data={'native':outputs,'audioMass':sound,'issues':issues};save('downloads.json',data);print('originals',len(outputs),'sound',len(sound),'files',sum(len(x['downloads']) for x in outputs+sound),'issues',len(issues),issues[:12])

