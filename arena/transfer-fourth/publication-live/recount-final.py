from links import *
from collections import Counter
from datetime import datetime as dt
import statistics, csv, copy
ids=read(A/'identity-reveal.json'); index=read(A/'preview-sources.json');proto=read(A/'protocol.json');pub=read(A/'results.json');decision=read(A/'decision.json');ns=read(O/'navigation/observations.json')
runs={r['id'][10:]:r for r in read(O/'navigation/productive-ui-arena-results.json') if r['id'].startswith('transfer4-')};ts=proto['tasks'];cs=proto['conditions']
metrics=('visual','ease','overall');comparators=('oil-ui','release','no-skill');issues=[];checks=[];totals=[];groups=[];rows=[];files=[];badProof=[]
def test(name,b,where=''):
    if not b:issues.append([name,where])
    return bool(b)
def tree(p):return {str(x.relative_to(p)):x.read_bytes() for x in p.rglob('*') if x.is_file()}
def date(x):return dt.fromisoformat(x.replace('Z','+00:00'))
def pick(t,k):return [v for v in ids if v['task']==t and v['repetition']==k]
def get(n):return read(O/n)
test('36 frozen builds and runs',len(runs)==len(ids)==36 and len({e['alias'] for e in ids})==36 and len({(e['task'],e['condition'],e['repetition']) for e in ids})==36)
for t in ts:
    frozen=read(A/'judging'/t/'checks.json')
    for group in range(1,4):
        fold=A/'reviews'/t/f'group-{group}';j=read(fold/'first-judgments.json');v=read(fold/'visual-first.json');f=read(fold/'functions.json');g=next(u for u in j['groups'] if u['group']==group)
        sample=pick(t,group);mapping={r['condition']:r['alias'] for r in sample}
        test('anonymous quartet',len(mapping)==4 and set(mapping)==set(cs) and set(f['products'])==set(mapping.values()),str(fold))
        test('visual first',v['visualOrder']==g['visualOrder'] and date(v['judgedAt'])<=date(j['judgedAt']),str(fold))
        test('judgment null',all(a.get(k) is None for a in [j,f,v] for k in ['tokens','cost']),str(fold))
        result={}
        for met in metrics:
            order=v['visualOrder'] if met=='visual' else g[met+'Order'];rank={item:i for i,tier in enumerate(order) for item in tier}
            test('complete order',set(rank)==set(mapping.values()),str(fold))
            result[met]={name:('win' if rank[mapping['candidate']]<rank[mapping[name]] else 'loss' if rank[mapping['candidate']]>rank[mapping[name]] else 'tie') for name in comparators}
        groups.append(dict(task=t,repetition=group,outcomes=result))
        for item in sample:
            a=item['alias'];rid=item['id'];r=runs[rid];ind='transfer4-'+rid;d=read(A/'firsts'/rid/'delivery.json');local=read(D/'arena/runs'/(ind+'.json'));work=d['observedWorkingSeconds'];elapsed=(date(d['endedAt'])-date(d['startedAt'])).total_seconds()
            test('run JSON and Download data',all(local[u]==r[u] for u in local if u not in ['screenshots','activeScreenshots']),rid)
            test('identity',r['task']==t and r['condition']==item['condition'] and r['repetition']==group and r['observations']['anonymousAlias']==a,rid)
            vote=r['visualVotes'][0];test('three rankings',len(r['visualVotes'])==1 and vote['alias']==a and all(vote[m+'Order']==g[m+'Order'] for m in metrics),rid)
            test('generation times',r['generation']['seconds']==work and r['timing']['builderObservedWorkingSeconds']==work and r['timing']['startedAt']==d['startedAt'] and r['timing']['finishedAt']==d['endedAt'],rid)
            test('null generation',d['actualTokens'] is d['costUSD'] is r['budget']['tokens'] is None and all(r['generation'][k] is None for k in ['inputTokens','outputTokens','totalTokens','costUSD']),rid)
            source=tree(A/'firsts'/rid/'site');target=tree(D/'arena/candidates'/ind);test('archive byte identity',source==target,rid);files.append(dict(id=rid,count=len(source),same=source==target))
            frame=[p for p in index if p['id']==ind];test('six states',len(frame)==6 and len({(p['state'],tuple(p['viewport'])) for p in frame})==6,rid)
            for ix in frame:
                size={1440:'desktop',390:'mobile',320:'short'}[ix['viewport'][0]];kind='screenshots' if ix['state']=='initial' else 'activeScreenshots';url=G+R+'/'+ix['published'];test('preview link',ix['alias']==a and ix['original'].startswith(str(fold)+'/') and a in ix['original'] and ix['original'].endswith(ix['state']+'.png') and url==r[kind][size],ix['original'])
            cr=f['products'][a]['checks'];test('fixed 12',frozen['allChecksAreCore'] and sorted(i['number'] for i in cr)==list(range(1,13)) and len(r['checks'])==12,rid)
            for item2 in cr:
                k=item2['number'];raw=next(w for w in r['checks'] if w['key']==str(k));same=all(raw[key]==item2[q] for key,q in [('name','check'),('detail','actual'),('evidence','evidence'),('status','status')]);test('matching check',same,(rid,k))
                match=item2['check']==frozen['checks'][k-1];test('protocol check',match,(rid,k))
                for e in item2['evidence']:
                    fn=fold/e
                    if not fn.exists():badProof.append([rid,k,e])
                checks.append(dict(id=rid,task=t,arm=item['condition'],number=k,status=item2['status'],same=same,protocol=match))
            rows.append(dict(id=rid,task=t,condition=item['condition'],elapsed=elapsed,work=work))
test('group comparisons',groups==pub['comparisons']);write('recount-individual.json',dict(comparisons=groups,checks=checks,times=rows,files=files,unresolvedRelativeEvidence=badProof))
def stats(items):
    result={}
    for metric in metrics:
        result[metric]={}
        for other in comparators:
            n=Counter(v['outcomes'][metric][other] for v in items)
            result[metric][other]={'wins':n['win'],'ties':n['tie'],'losses':n['loss'],'denominator':len(items),'winRate':n['win']/len(items)}
    return result
s=stats(groups);test('all preferences',s==pub['preference']);byTask={t:stats([g for g in groups if g['task']==t]) for t in ts};test('preferences per task',byTask==pub['preferenceByTask'])
text=get('visitor/entry-390.json')['text']
for t in ts:
    for c in cs:
        times=[v for v in rows if v['task']==t and v['condition']==c];counts=Counter(q['status'] for q in checks if q['task']==t and q['arm']==c);elapsed=statistics.median(q['elapsed'] for q in times);work=statistics.median(q['work'] for q in times)
        comp=pub['functions'][t][c];test('function cells',comp['total']==sum(counts.values())==36 and comp['statusCounts']==counts and comp['medianWorkingSeconds']==work and comp['medianElapsedSeconds']==elapsed and comp['actualMedianTokens']==None and comp['observedTimeCount']==comp['observedElapsedTimeCount']==3,(t,c))
        test('elapsed and work display',f'{elapsed:.1f} s elapsed' in text and f'{work:.1f} s work' in text,(t,c,elapsed,work));totals.append(dict(task=t,condition=c,counts=dict(counts),total=sum(counts.values()),elapsed=elapsed,work=work))
    for k in range(1,13):
        passes={c:sum(q['status']=='passed' for q in checks if q['task']==t and q['arm']==c and q['number']==k) for c in cs}
        test('core versus release',passes==pub['coreChecks'][t][k-1]['passes'] and passes['candidate']>=passes['release'],(t,k))
test('decision',s['visual']['oil-ui']['wins']>=6 and s['overall']['release']['wins']>=6 and all(byTask[t]['overall']['release']['wins']>=1 for t in ts) and decision['adopt'] and 'Fourth frozen study only' in decision['scope'] and decision['publicSummary'] in text)
test('null token and efficiency',pub['actualTokens'] is pub['actualCostUSD'] is decision['efficiency']['actualTokens'] is decision['efficiency']['costUSD'] is None and decision['efficiencyGate']==pub['efficiencyGate']=='unmet' and '20% efficiency gate remains unmet' in text)
nav=[]
for w,n in ns.items():
    test('three views',len(n['run'])==36 and len(n['blind'])==18 and len(n['prepare'])==3 and not n['errors'],w)
    test('search',all(len(hits)>0 for q,hits,u in n['search']),w)
    test('return',all(all(x['returned'].values()) for x in n['run'] if x.get('returned')),w)
    test('rendered',all('12 / 12' in row['text'] and 'Not supplied' in row['text'] and row['rows']>=12 and row['width']<=int(w) and str(runs[row['id'][10:]]['generation']['seconds'])+' seconds' in row['text'] for row in n['run']),w)
    for pair in n['blind']:
        candidates=[runs[x[0].split('/')[-1][:3]] for x in pair['im']];test('comparable',len(set(x['condition'] for x in candidates))==2 and len(set(x['repetition'] for x in candidates))==1 and all(x['task']==pair['task'] for x in candidates),(w,pair['task']))
        test('blind preview',all([a,b]=={'desktop':[1440,900],'mobile':[390,640],'short':[320,480]}[pair['viewport']] and u.endswith(('active' if pair['state']=='active' else 'initial')+'.webp') for u,a,b in pair['im']),pair['task'])
    nav.append(dict(width=w,runs=len(n['run']),pairs=len(n['blind']),briefs=len(n['prepare']),errors=n['errors']))
test('all pixels',len(get('pixels.json'))==216 and all(z['pixels'] and z['dimensions'] for z in get('pixels.json')))
live=get('transfer-session/compare.json');iso=get('isolation/compare.json');seven=next(v for v in iso if v['id']=='r07');scope=get('isolation/storage-access.json')
test('storage paired',len(scope)==84 and all(v['noOtherChange'] and v['scopedCount']==len(v['calls']) and not v['unscoped'] for v in scope))
test('full manual transfer',all(seven[k] for k in ['starterUnaffected','isolatedExact','sameAfterReload','originalStillSame','reverseHandoffExact']))
def csvrows(p):
    with open(p,encoding='utf-8-sig',newline='') as f:return list(csv.reader(f))
def cols(p):return csvrows(O/'ordinary'/p)
def astext(v):return str(v).lower() if type(v)==bool else str(v)
def table(name,records):
    r=cols(name);return r[1:]==[[astext(d[k]) for k in r[0]] for d in records]
expected=read(A/'inputs/checkin-desk/samples/evening.json');expected['attendees'][8].update(checkedIn=True,notes='補件,"兩人"\n已領教材 🌿');expected['filters']['query']='C109';expected['selectedId']='p009';expected['undo']={'id':'p009','previous':{'checkedIn':False,'notes':''}}
test('check-in download',get('ordinary/event.json')==get('ordinary/event-reopened.json')==expected and table('visible.csv',[expected['attendees'][8]]))
m=read(A/'inputs/map-rounds/samples/round.json');m['points'][3].update(done=True,note='同名的 4 號,"茶水"\n備妥 🌿');mm=get('ordinary/map.json');test('map download',mm==get('ordinary/map-reopened.json') and mm['points']==m['points'] and mm['selectedId']=='stand-b' and table('map.csv',m['points']))
std=csvrows(A/'inputs/curve-desk/samples/standards.csv');std[-1][-1]='false';unknown=csvrows(A/'inputs/curve-desk/samples/unknowns.csv');got=cols('unknown.csv');test('curve download',got==cols('unknown-reopened.csv') and [r[:3] for r in got]==unknown and [float(r[-1]) for r in got[1:]]==[20,30,5] and cols('standards.csv')==std and get('ordinary/calibration.json')==get('ordinary/calibration-reopened.json'))
test('sitemap',len(get('meta/browser.json'))==55 and all(z['ok'] for z in get('meta/browser.json')))
summary=dict(revision=R,run=49110714710,firstBuilds=len(runs),files=sum(v['count'] for v in files),groups=len(groups),preferences=s,preferencesByTask=byTask,functions=totals,totalChecks=len(checks),statuses=Counter(c['status'] for c in checks),coreComparisons=36,previewPixels=len(get('pixels.json')),navigation=nav,relativeEvidenceMissing=len(badProof),checksToInvestigate=issues,scope=decision['scope'],token=None,cost=None,efficiency='unmet',storage=dict(calls=sum(v['scopedCount'] for v in scope),bridges=sum(v['bridgePresent'] for v in scope),originalResumes=sum(v['frozen']['showsImported'] for v in live),isolatedResumes=sum(v['live']['showsImported'] for v in live),manualR07=seven['reverseHandoffExact']),publication='needs-copy-correction',practice=get('prepare.json'))
summary.update(verifiedPublicLinks=len(get('links.json')['actualLinks']),linkFailures=[v for v in get('links.json')['actualLinks'] if not v.get('ok')],sitemapReadable=sum(z['ok'] for z in get('meta/browser.json')),testCorrection='Initial validator used UTC elapsed and integer display. Agent generation reports observedWorkingSeconds without truncation.',evidencePaths=sum(len(c['evidence']) for r in runs.values() for c in r['checks']),allPublicBytes={'sameAsGit':278,'scopedOrNoindex':84,'isolatedPreviewEntries':36},replayException='checkin-desk/group-2 uses node replay.cjs followed by python3 assess.py as documented in its review.md.',products={'r04':'s5 excluded, [20,30,5] mg/L after JSON reload','r07':'C109 manually transferred to original, identical','r12':'only stand-b note and done edited, six ordered points'},findings=[{'scope':'public disclosure','issue':'No product edits during publication conflicts with real Pages deployment transformations. Clarify original code vs isolated previews, instruct users to import work files in previews.'}],originalObservation='first-impression.md')
write('checks.json',summary);print('ISSUES',len(issues),issues[:16]);print('REFERENCES',len(badProof),badProof[:6]);print(len(runs),len(groups),len(checks),len(files),sum(v['count'] for v in files),summary['storage'])
