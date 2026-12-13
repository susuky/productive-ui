from pathlib import Path as P
import json,os,datetime,sys,collections
A=P(os.environ['A']); J=lambda s:json.loads((A/s).read_text());tag=sys.argv[1] if len(sys.argv)>1 else 'visit-live'
origin=J('visit-live/links-observed.json');new=J(tag+'/links-observed.json');recount=J(tag+'/recount.json')
origVisits=J('visit-live/visits.json');visits=J(tag+'/visits.json')
def workflows(folder):
 r=J(folder+'/results.json');checks=[o for v in r for o in v['checks']];events=[o for v in r for o in v['events']]
 return dict(records=len(r),observations=len(checks),exceptions=[o for o in checks if not o['ok']],stopped=[e for e in events if e['event']=='stopped'],errors=[e for e in events if 'error' in e['event']],screens=len(list((A/folder).rglob('*.png'))),downloads=dict(collections.Counter(e['kind'] for e in events if e['event']=='download')),reread=[v['id'] for v in r if v['w']=='revisit' and v['checks'][0]['ok']],evidence=folder+'/results.json')
def visit(arr):
 return [dict(width=s['width'],height=s['height'],screens=len(s['observations']),faults=s['faults'],errors=s['errors'],returned=next(x['count'] for x in s['observations'] if x['name']=='filter-return'),rawId=s.get('rawId'),blind=len([q for q in s['observations'] if q['name'].startswith('blind-')])) for s in arr]
old=J('queue-initial/queue.json');test=(A/'queue-final/all-entries.json').exists()
queue=J('queue-final/queue.json') if test else []
urls=J('queue-final/all-entries.json') if test else []
obs=new['results'];site='https://susuky.github.io/productive-ui/arena/'
index=[o['url'] for o in obs if o['url'] in [site,site+'mature-extension-study.html',site+'task-editor-versions.html'] and o['meta'].get('canonical')==o['meta'].get('og:url')==o['url'] and 'description' in o['meta'] and 'noindex' not in o['meta'].get('robots','')]
matrix=J('upstream.json');S=J('source/source.json')
t=J('published-paths.json')
paths=J('new-replay/comparison.json')
decisionRoot=P('arena/mature-extension/adoption-review')
decision=json.loads((decisionRoot/'decision.json').read_text())
calls=J('apps-live/results.json')
evidence=[]
for s in calls:
 for e in s['events']:
  if e['event']=='download':evidence.append({'run':s['id'],'viewport':s['w'],'file':'apps-live/'+e['file'],'type':e['kind']})
g=J('visit-live/recount.json')['groups']
r={'reviewedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'initial':'first-verdict.md','initialSourceRevision':'b494d48d0b3c3243d63edf5fcf32ddfdd556c9ac','reviewedPagesRevision':new['publicRevision'],'fullWorkflowPagesRevision':origin['publicRevision'],'independentOriginalDecision':recount['outcome'],'initialIssues':[{'finding':'英文原題標記 zh-Hant','record':'first-look/task-editor-versions.html','observedAfter':next(o['meta'].get('preLang') for o in obs if o['url']==site+'task-editor-versions.html')},{'finding':'CLI 舊路徑與原題不同','first':'cli-local.log','corrected':'cli-public.log','actualEntry':J('cli-1032a5163/published-cli-run.json')['entry']},{'finding':'預設 Queue 的第一畫面在 Pages 被解析成錯誤圖片網址','first':'queue-initial/queue.json','initialBroken':sum(1 for row in old for img in row['imgs'] if not img[1]),'finalSuccessfulImages':sum(1 for row in queue for img in row['imgs'] if img[1]>0),'finalBroken':sum(1 for row in queue for img in row['imgs'] if not img[1]),'finalDistinctValid':sum(1 for row in urls if row.get('status')==200),'queueFinal':test},{'finding':'決定副本的相對證據路徑需要 adoption-review 基準','decisionLink':next(x for x in J(tag+'/links.json') if x.endswith('decision.json')),'decisionReferences':{name:(decisionRoot/name).exists() for kind in ('replay','evidence') for name in decision[kind]}}],'liveApp':workflows('apps-live'),'actualDownloads':evidence,'localApp':workflows('apps-local-02'),'originalAdapterStops':workflows('apps-local-01')['stopped'],'blindInitial':visit(origVisits),'blindFinal':visit(visits),'upstreamObserved':matrix,'source':S['paths'],'sourceEvidence':'source/source.json','sourcePathsMissing':[v['path'] for v in t if v['missing']],'pageIndexing':{'eligible':index,'sitemap':next(x['listed'] for x in obs if 'listed' in x),'noindexPreviewCount':sum(1 for x in obs if '/arena/candidates/' in x['url'] and x.get('meta',{}).get('robots')=='noindex,follow')},'responses':new['statuses'],'firstRevisionResponses':origin['statuses'],'linksSource':tag+'/links-observed.json','initialJudgments':g,'counts':recount['firstCounts'],'byCheck':recount['passedByCheck'],'preferences':recount['comparisonsW_T_L'],'medians':recount['medians'],'images':recount['imageCount'],'core':recount['coreStatuses'],'blindRevealedAt':recount['revealAt'],'recalculationDifferences':recount['issues'],'downloadedOriginalRecords':{k:v for k,v in recount['native'].items() if k!='pairs'},'originalReplayedGroup2':recount['replay'],'freshReplay':{'readyEntries':sum(z['state']=='ready' for x in paths['groups'] for z in x['entries']),'screens':len(list((A/'new-replay/desktop-only').rglob('*.png'))),'commands':'published-replay.log'},'clipboards':J('copy-permitted.json'),'usage':recount['authorScope'],'audit':'This is a review of the original blind evidence and a separate live operation. No additional preference votes or first judgments were added.'}
(A/'checks.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
(A/'links.json').write_text(json.dumps({'pages':new,'upstream':S['links'],'queue':urls},ensure_ascii=False,indent=2))
print('live apps:',r['liveApp'],'links:',r['responses'],'images:',r['images'],'queue',r['initialIssues'][2],'missing:',r['sourcePathsMissing'],'mismatches:',r['recalculationDifferences'],'revision:',r['reviewedPagesRevision'])
