import os,glob,json,sys,collections,pathlib,xml.etree.ElementTree as ET,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)))
entries=[];errors=[];traces=[];render=[]
def read(p):return json.load(open(p))
for f in sorted(glob.glob('*/*/*/trace.json')):
 j=read(f)
 traces.append({'案例':f,'畫面':j['size'],'紀錄步數':len(j['steps']),'原生下載數':len(j['downloads']),'檢查數':len(j['checks']),'差異':[c for c in j['checks'] if not c['ok']],'中止':j.get('abort','').split('\n')[0],'錯誤':j['errors']})
 for d in j['downloads']:
  file=d['file']
  try:
   if file.endswith('.json'):
    entries.append({**d,'JSON':read(file)})
    continue
   doc=ET.parse(file).getroot();ids=[e.attrib['id'] for e in doc.iter() if 'id' in e.attrib]
   assert doc.tag=='{http://www.w3.org/2000/svg}svg'
   dupe=[k for k,v in collections.Counter(ids).items()if v>1]
   negatives=[e.attrib for e in doc.iter() for k in ('width','height','rx','ry') if e.get(k,'').startswith('-')]
   areas={e.get('id'):dict(e.attrib,content=''.join(e.itertext())) for e in doc.iter() if e.get('id') in ['reef','red','pink','green','tree','drift','moss','chorus','svg_1','bead','kite']}
   entries.append({**d,'尺寸':[doc.get('width'),doc.get('height')],'重複ID':dupe,'負尺寸':negatives,'物件':areas})
   if dupe or negatives:errors.append([file,dupe,negatives])
   if file.endswith(('/painted.svg','/actual.svg','/units.svg','/attributes.svg','/coords.svg','/edited.svg','/drawing.svg','/ime.svg','/returned-a.svg','/returned-b.svg','/end.svg','/new.svg')):render.append(file)
  except Exception as e:errors.append([file,str(e)])
def dump(f,j):json.dump(j,open(f,'w'),ensure_ascii=False,indent=1)
dump('downloads.json',entries);dump('traces.json',traces);dump('render-list.json',render);dump('parse-errors.json',errors)
print('案例',len(traces),'下載',len(entries),'原生SVG',sum(e['file'].endswith('.svg') for e in entries),'獨立渲染',len(render),'XML異常',errors[:4])
print('中止',[(e['案例'],e['中止'])for e in traces if e['中止']]);print('差異',[(e['案例'],[v['what']for v in e['差異']])for e in traces if e['差異']]);print('錯誤',[(e['案例'],len(e['錯誤']))for e in traces if e['錯誤']])
os.execvp('node',['node','render.cjs'])