import ast,json,subprocess
from collections import Counter
from pathlib import Path
from PIL import Image
root=Path('../../../../..').resolve()
local=root/'arena/transfer-fourth'
src=Path('observed')
def read(path):return json.loads(Path(path).read_text())
def save(path,data):Path(path).write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
index=read(src/'preview-sources.json')
ids={row['id']:row for row in read(src/'identity-reveal.json')}
runs={}
images=[]
groups={}
raw_prefix='https://raw.githubusercontent.com/susuky/productive-ui/'+read('../deployment.json')['revision']+'/'
for file in sorted((src/'runs').glob('*.json')):
 d=read(file);rid=d['id'];entry=ids[rid[-3:]]
 report=d['method']['review'].split('/transfer-fourth/')[1]
 vote=d['visualVotes'][0];folder=src/report
 judgments=read(folder/'first-judgments.json')['groups'][0]
 checks=read(folder/'functions.json')['products'][vote['alias']]['checks']
 site=local/'firsts'/entry['id']/'site';posted=root/d['candidate']
 source={f.relative_to(site) for f in site.rglob('*') if f.is_file()}
 copies={f.relative_to(posted) for f in posted.rglob('*') if f.is_file()}
 delivery='firsts/'+entry['id']+'/delivery.json'
 html=(src/'entry'/(rid+'.html')).read_text()
 info=d['publication']
 names={'name':'check','detail':'actual','status':'status','evidence':'evidence'}
 result={
  'condition':d['condition'],'alias':vote['alias'],'group':report,'task':d['task'],
  'identity':all(d[k]==entry[k] for k in ['task','condition','repetition']) and entry['alias']==vote['alias'],
  'delivery':read(src/delivery)==read(local/delivery) and d['runNotes'].endswith('/'+delivery),
  'original':source==copies and all((site/f).read_bytes()==(posted/f).read_bytes() for f in source),
  'source':d['source']=='candidates/'+rid+'/index.html' and sorted(d['sourceFiles'])==sorted(map(str,source)),
  'isolation':info['storage']=='per-run' and 'per-run storage isolation' in info['method'] and 'arena:'+rid+':' in html and 'noindex,follow' in html,
  'deployment':info['deploymentSource']=='https://github.com/susuky/productive-ui/blob/main/scripts/build-pages.py' and (src/'build-pages.py').read_bytes()==(root/'scripts/build-pages.py').read_bytes(),
  'tokensNull':all(d['generation'][k] is None for k in ['inputTokens','outputTokens','totalTokens','costUSD']),
  'ranks':all(vote[k]==judgments[k] for k in ('visualOrder','easeOrder','overallOrder')),
  'judgmentURL':vote['evidence'].endswith(report+'/first-judgments.json'),
  'passed':sum(r['status']=='passed' for r in d['checks']),
  'identicalChecks':sum(all(r[x]==o[y] for x,y in names.items()) and str(r['key'])==str(o['number']) for r,o in zip(d['checks'],checks)),
  'coreTotal':len(d['checks'])==len(checks)==12 and d['summary']==dict(total=12,passed=12,failed=0,unassessed=0),
  'images':sum(t['id']==rid for t in index)
 }
 for key,state in [('screenshots','initial'),('activeScreenshots','active')]:
  for slot,href in d[key].items():
   matching=[s for s in index if s['id']==rid and href==raw_prefix+s['published']]
   row=matching[0];width,height=row['viewport'];a=root/row['published'];b=root/row['original']
   with Image.open(a) as webp,Image.open(b) as png:
    images.append({'id':rid,'href':href,'source':row['original'],'state':state,'size':[width,height],
    'match':len(matching)==1 and row['alias']==entry['alias'] and row['state']==state and [width,height]==[d['method'][slot]['width'],d['method'][slot]['height']] and (entry['alias']+'/' in row['original'] or entry['alias']+'-' in row['original']) and str(width)+'x'+str(height) in row['original'] and report+'/' in row['original'],
    'dimensions':webp.size==png.size==(width,height),
    'lossless':webp.format=='WEBP' and png.format=='PNG' and b'VP8L' in a.read_bytes()[:40],
    'same':webp.convert('RGBA').tobytes()==png.convert('RGBA').tobytes()})
 runs[rid]=result
 if report not in groups:
  special=report=='reviews/checkin-desk/group-2'
  commands=['node replay.cjs','python3 assess.py'] if special else ['bash replay.sh']
  review=(folder/'review.md').read_text()
  commandResults=[]
  for cmd in commands:
   prog,name=cmd.split();p=folder/name
   if prog=='python3':
    ast.parse(p.read_text());syntax=True
   else:
    syntax=subprocess.run([prog,'-n' if prog=='bash' else '--check',str(p)],capture_output=True).returncode==0
   commandResults.append({'command':cmd,'raw':str(p.relative_to(src)),'inReview':cmd in review,'syntax':syntax,'sameFile':p.read_bytes()==(local/report/name).read_bytes()})
  groups[report]={'judgment':read(folder/'first-judgments.json')==read(local/report/'first-judgments.json'),'functionFile':read(folder/'functions.json')==read(local/report/'functions.json'),'commands':commandResults,'workingDirectory':'<output>/review/'+folder.name}
save('image-pairs.json',images)
readme=(src/'README.md').read_text()
guide={
 'eightAndException':all(s in readme for s in ['八組','replay.sh','reviews/checkin-desk/group-2/review.md','node replay.cjs','python3 assess.py']),
 'prepareUsage':'python3 arena/transfer-fourth/prepare-replay.py <task> --output <new-directory>' in readme,
 'prepareSource':(src/'prepare-replay.py').read_bytes()==(local/'prepare-replay.py').read_bytes(),
 'help':subprocess.run(['python3',str(local/'prepare-replay.py'),'--help'],text=True,capture_output=True,check=True).stdout,
 'savedGrade':"P('corrected'" in (src/'reviews/checkin-desk/group-2/assess.py').read_text(),
 'newResults':"const dir='replay/'" in (src/'reviews/checkin-desk/group-2/replay.cjs').read_text()
}
out={'runs':runs,'groups':groups,'guide':guide,
 'totals':{'original':sum(x['original'] for x in runs.values()),'delivery':sum(x['delivery'] for x in runs.values()),'isolated':sum(x['isolation'] and x['deployment'] for x in runs.values()),'groups':sum(x['judgment'] for x in groups.values()),'core':sum(x['identicalChecks'] for x in runs.values()),'passed':sum(x['passed'] for x in runs.values()),'images':len(images),'lossless':sum(all(x[k] for k in ['same','match','dimensions','lossless']) for x in images),'unique':len(set(x['href'] for x in images)),'states':dict(Counter(x['state'] for x in images)),'replayCommands':sum(all(t[k] for k in ['syntax','inReview','sameFile']) for x in groups.values() for t in x['commands']),'tokenNull':sum(x['tokensNull'] for x in runs.values())},
 'sourceOfImages':'216 個正式網址由公開 metadata 核對。完整像素比對讀取公開 checkout，另由瀏覽器實開 r12 短屏 active 原圖與 WebP。'}
save('audit.json',out)
print(out['totals']);print(guide)
print('run mismatches',[(k,f) for k,v in runs.items() for f,t in v.items() if t is False])
print('issues',[(k,v) for k,v in groups.items() if not v['judgment'] or not v['functionFile'] or any(not all(x[k] for k in ['syntax','inReview','sameFile']) for x in v['commands'])])
print('images',[(r['id'],r['state'],[k for k,v in r.items() if v is False]) for r in images if any(v is False for v in r.values())][:8])

