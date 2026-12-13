from pathlib import Path
import json, difflib
O=Path(__file__).resolve().parent;D=O.parent;A=Path('arena/transfer-fourth')
def read(p):return json.loads(Path(p).read_text())
def write(n,v):(O/n).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
def files(t):return {str(f.relative_to(t)):f.read_bytes() for f in t.rglob('*') if f.is_file()}
data=read(O/'independent.json');reps=read(O/'repeats.json');source=A/'firsts/r12/site';before=D/'before/map-rounds/V23';after=D/'after/map-rounds/V23';sample=read(D/'before/map-rounds/original/samples/round.json');x=files(source);y=files(before);z=files(after);delta=[q for q in sorted(set(z)|set(y)) if y.get(q)!=z.get(q)];diff=list(difflib.unified_diff(y['app.js'].decode().splitlines(),z['app.js'].decode().splitlines(),fromfile='before/app.js',tofile='after/app.js'));(O/'change.diff').write_text('\n'.join(diff)+'\n')
proof=[];recalc=[]
for side in ['before','after']:
 folder=D/(side+'-observations')/'V23';a=read(folder/'rapid.json');ordinary=[v for v in a if not v['control']]
 def missed(r):return [s['expected'] for s in r['steps'] if s['immediate']!=s['expected']]
 identical=True
 for r in a:
  f=folder/('trial-'+str(r['trial'])+'.json');j=read(f);identical &= j['points']==sample['points'];proof.append(dict(side=side,trial=r['trial'],control=r['control'],delay=r['delay'],misses=missed(r),expected=r['steps'][-1]['expected'],saved=j['selectedId'],downloadEqualsFinal=j==r['final'],events=[e for e in r['events'] if e[1] in ['zoomstart','zoomend']],file=str(f.relative_to(D))))
 recalc.append(dict(condition=side,trials=len(a),ordinaryTrials=len(ordinary),ordinaryTrialsWithMisses=sum(bool(missed(r)) for r in ordinary),ordinaryTrialsWithFinalWrongTarget=sum(r['final']['selectedId']!=r['steps'][-1]['expected'] for r in ordinary),nativeDownloads=len(a),pointRecordsUnchanged=identical,normalZoomStarts=sum(e[1]=='zoomstart' for r in ordinary for e in r['events'])))
write('original-trials.json',proof)
summary=dict(task='map-selection-repair',version='V23',scope='修正版獨立操作及與首次成品差異',source=str(source),sameBefore=x==y,changed=delta,firstsFileCount=len(x),onlyMarkerHandler=delta==['app.js'] and [l for l in diff[2:] if l[:1] in '+-']==["+      marker.on('dblclick',()=>select(p.id,false));"],inputsIntact=files(A/'inputs/map-rounds')==files(D/'before/map-rounds/original')==files(D/'after/map-rounds/original'),independent=[dict(width=row['w'],passed=sum(bool(t.get('pass')) for t in row['checks']),total=len(row['checks']),downloads=len(row['downloads']),errors=row['errors'],durationMs=row['events'][5]['ms']-row['events'][0]['ms']) for row in data['all']],repeats=[dict(w=r['w'],h=r['h'],delay=r['delay'],selected=r['downloaded'],changed=r['changed'],ok=r['ok']) for r in reps],authorRecalculated=recalc,authorComparisonSame=recalc==read(D/'comparison.json'),all16EqualLoggedState=all(v['downloadEqualsFinal'] for v in proof),firstAttempts=['natural/ 靜態路徑誤用，改用 intake/ 的完整巢狀路徑','selection/ 首次連點與修改','independent.json 作者比較前獨立判斷'],actualTokens=None,costUSD=None)
summary['passed']=all([summary['sameBefore'],summary['onlyMarkerHandler'],summary['authorComparisonSame'],summary['all16EqualLoggedState'],all(v['passed']==v['total']==22 and not v['errors'] for v in summary['independent']),len(reps)==6 and all(v['ok'] for v in reps)])
write('checks.json',summary)
links=[dict(source=k,exists=(D/k).exists()) for k in ['REVIEW.md','comparison.json','rapid.cjs','before/map-rounds/original/TASK.md','before/map-rounds/original/DATA.md','before/map-rounds/original/samples/round.json','before/map-rounds/V23/app.js','after/map-rounds/V23/app.js','after/map-rounds/V23/index.html','before-observations/V23/rapid.json','after-observations/V23/rapid.json','review/first-verdict.md','review/independent.json','review/repeats.json','review/original-trials.json','review/change.diff']]
write('links.json',dict(relativeTo=str(D.relative_to(Path.cwd())),evidence=links,repoPaths=[str(source),str(A/'follow-up/r12/README.md'),str(A/'inputs/map-rounds/TASK.md')],downloads=[str(p.relative_to(O)) for p in sorted((O/'downloads').glob('*'))]+[str(p.relative_to(O)) for p in sorted((O/'repeat').glob('*.json'))]))
print(summary['passed'],summary['inputsIntact'],summary['firstsFileCount'],summary['authorComparisonSame'],summary['all16EqualLoggedState'],summary['independent'])
