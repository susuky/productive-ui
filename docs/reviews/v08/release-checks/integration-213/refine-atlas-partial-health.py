from pathlib import Path
from datetime import datetime,timezone
import json,difflib,subprocess,re
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/release-checks/integration-213';E=R/'evidence/v08/release-checks/integration-213/atlas';Q=E/'qualified';S=R/'.artifacts/release-integration-213/atlas-source-qualified';B=R/'.artifacts/release-integration-213/atlas-dist-final'
changes=[]
def edit(rel,transform):
 p=S/rel;before=p.read_text();after=transform(before);assert after!=before
 out=E/'partial-health-source';(out/'before'/rel).parent.mkdir(parents=True,exist_ok=True);(out/'after'/rel).parent.mkdir(parents=True,exist_ok=True)
 (out/'before'/rel).write_text(before);(out/'after'/rel).write_text(after);p.write_text(after)
 changes.append({'path':rel,'beforeBytes':len(before.encode()),'afterBytes':len(after.encode())})
def one(text,old,new):
 assert text.count(old)==1,old
 return text.replace(old,new,1)
def rings(text):
 text=one(text,'recoveryEstimated=false,recoveryBand}:{','recoveryEstimated=false,recoveryBand,availableOnly=false}:{')
 text=one(text,"recoveryBand?:'high'|'middle'|'low'}){","recoveryBand?:'high'|'middle'|'low';availableOnly?:boolean}){")
 lines=text.splitlines(True)
 for i,line in enumerate(lines):
  for kind in ['sleep','recovery','strain']:
   if '<HealthScoreRing kind="'+kind+'"' in line:
    lines[i]=line.replace('<HealthScoreRing','{(!availableOnly||'+kind+'!=null)&&<HealthScoreRing',1).replace('/>','/>}',1)
 return ''.join(lines)
edit('apps/web/src/components/HealthScoreRings.tsx',rings)
def overview(text):
 text=one(text,'const hasHealthReadings=sleepScore!=null||recoveryScore!=null||strain!=null||monitorCount>0||Boolean(latestStress);','const hasDailyScores=sleepScore!=null||recoveryScore!=null||strain!=null;')
 text=one(text,'const healthHero=hasHealthReadings&&<div className="today-health-hero"><HealthScoreRings','const healthHero=(hasDailyScores||Boolean(latestStress))&&<div className="today-health-hero">{hasDailyScores&&<HealthScoreRings availableOnly')
 text=one(text,"recoveryBand={recoveryScoreBand(recoveryScore,summary.recovery?.mode,summary.recoveryDisplay.kind)}/>\n","recoveryBand={recoveryScoreBand(recoveryScore,summary.recovery?.mode,summary.recoveryDisplay.kind)}/>}\n")
 text=one(text,'        <div className="today-monitors">','        {(monitorCount>0||latestStress)&&<div className="today-monitors">')
 lines=text.splitlines(True)
 for i,line in enumerate(lines):
  if '<a className="today-monitor"' in line:lines[i]=line.replace('<a ','{monitorCount>0&&<a ',1).replace('</a>','</a>}',1)
  elif '<a className="today-monitor today-monitor-stress"' in line:lines[i]=line.replace('<a ','{latestStress&&<a ',1).replace('</a>','</a>}',1)
 text=''.join(lines)
 return one(text,'        </div></div>;','        </div>}</div>;')
edit('apps/web/src/components/TodayOverview.tsx',overview)
style="""
/* Keep populated daily signals compact; missing scores have no placeholder tile. */
.main-content .today-overview .today-health-hero {display:flex;flex-wrap:wrap;align-items:center;gap:12px 24px;margin:0 0 20px;padding:0 0 16px;border-block-end:1px solid var(--line)}
.main-content .today-overview .today-health-hero .health-score-rings {display:flex;flex:1 1 auto;flex-wrap:wrap;justify-content:flex-start;gap:12px 24px;max-inline-size:none;margin:0;padding:0}
.main-content .today-overview .today-health-hero .health-score-ring {flex:0 1 auto;min-inline-size:4.25em;gap:6px;border-radius:8px}
.main-content .today-overview .today-health-hero .health-ring-dial {inline-size:4.25em;block-size:4.25em;max-inline-size:none;width:4.25em;font-size:1rem}
.main-content .today-overview .today-health-hero .health-ring-dial>strong {font-size:1.5rem;line-height:1.1}
.main-content .today-overview .today-health-hero .health-ring-label {font-size:.8125rem;line-height:1.35;letter-spacing:0;text-transform:none}
.main-content .today-overview .today-health-hero .health-ring-note {font-size:.75rem;margin:0}
.main-content .today-overview .today-monitors {display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center}
.main-content .today-overview .today-monitor {display:flex;align-items:center;gap:8px;min-block-size:44px;padding:0;border:0;border-radius:0;background:transparent}
.main-content .today-overview .today-monitor>span {font-size:.8125rem;font-weight:500;letter-spacing:0;color:var(--muted)}
.main-content .today-overview .today-monitor>strong {font-size:1.125rem;gap:3px;margin:0}
.main-content .today-overview .today-monitor>strong>small,.main-content .today-overview .today-monitor>small {font-size:.75rem}
.main-content .today-overview .today-monitor>strong>svg,.main-content .today-overview .today-monitor>span>svg {display:none}
@media(max-width:760px) {
 .main-content .today-overview .today-health-hero {gap:8px 16px;margin-block-end:16px;padding-block-end:12px}
 .main-content .today-overview .today-health-hero .health-score-rings {gap:8px 20px}
}
"""
edit('apps/web/src/components/TodayWorkspace.css',lambda text:text+style)
manifest=json.loads((Q/'current-source-inputs.json').read_text())
rel='apps/web/src/components/HealthScoreRings.tsx'
assert rel not in {x['path'] for x in manifest['changes']}
pre=(R/'.artifacts/release-integration-213/atlas-source-before-qualified'/rel).read_bytes()
p=Q/'current-preimages'/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(pre)
manifest['changes'].append({'path':rel,'method':'Optional availableOnly defaults to existing behavior; overview opts in','beforeBytes':len(pre),'afterBytes':(S/rel).stat().st_size})
manifest['preservedFiles'].remove(rel)
patch=[]
for item in manifest['changes']:
 rel=item['path'];before=(Q/'current-preimages'/rel).read_bytes() if item['beforeBytes'] is not None else b'';after=(S/rel).read_bytes()
 item['afterBytes']=len(after)
 p=Q/'final-postimages'/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(after)
 patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile='a/'+rel if item['beforeBytes'] is not None else '/dev/null',tofile='b/'+rel,n=4))
manifest['dist']=str(B);manifest['partialHealthFollowup']=changes
(Q/'final-source-inputs.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
(D/'atlas-final-source.patch').write_text(''.join(patch))
(E/'partial-health-source/changes.json').write_text(json.dumps(changes,indent=2))
results=[]
for name,args in [('build-final',['node','--experimental-transform-types',str(D/'build-atlas-qualified-current.mjs'),str(B)]),('typecheck-final',['node',str(S/'node_modules/typescript/bin/tsc'),'--noEmit'])]:
 with(Q/(name+'.log')).open('w') as log:result=subprocess.run(args,cwd=S,stdout=log,stderr=subprocess.STDOUT,timeout=300)
 results.append({'name':name,'exitCode':result.returncode});print(json.dumps(results[-1]),flush=True);assert result.returncode==0
entries=re.findall(r'(?:src|href)="(/assets/[^"]+)"',(B/'index.html').read_text())
(Q/'final-build-results.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'complete':True,'steps':results,'entries':entries,'module':next(Path(x).name for x in entries if x.endswith('.js'))},indent=2))
print('ATLAS_FINAL_READY',entries,flush=True)
