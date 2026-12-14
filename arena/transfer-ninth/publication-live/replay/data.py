from pathlib import Path
import collections,os,json,subprocess,datetime
O=Path(os.environ['OUT']);W=Path(os.environ['W']);rev=os.environ['R'];root=Path('arena/transfer-ninth')
def load(p):return json.loads(Path(p).read_text())
data=load(root/'results.json');dec=load(root/'decision.json');protocol=load(root/'protocol.json');manifest=load(root/'follow-up/manifest.json')
def dump(name,d): (O/name).write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
def calls(cmd):return subprocess.check_output(cmd,text=True)
entries=load(O/'record-entries.json');products=load(O/'products.json');raw=load(W/'raw.json');core=data['coreObservations'];view=data['designatedViewportObservations']
problems=[];statuses={'pass':'passed','fail':'failed'}
def expect(x,msg):
 if not x:problems.append(msg)
byid={p['id'].split('-')[-1]:p for p in raw}
M={p['id']:p for p in manifest['rows']}
expect(len(raw)==len(byid)==len(entries)==36 and len(products)==42,'entry count')
expect(len({(r['studyTask'],r['condition'],r['repetition'])for r in raw})==36,'study cells')
rows=[]
for x in entries:
 id=x['id'][6:];r=byid[id];c=[z for z in core if z['id']==id];v=[z for z in view if z['id']==id]
 expect(len(c)==len(set(z['check']for z in c))==12 and len(v)==36,id+' denominator')
 for z in c:
  ch=z['check'];subset=[s for s in v if s['check']==ch]
  expect(sorted(s['viewport'] for s in subset)==sorted(protocol['viewports']),id+ch+' viewport')
  expect(z['status']==('fail' if any(s['status']=='fail'for s in subset)else 'pass'),id+ch+' collapse')
  this=next(q for q in r['checks'] if q['key']==ch)
  expect(this['status']==statuses[z['status']],id+ch+' raw mismatch')
  expect((root/z['source']).is_file() and z['evidence'],id+ch+' reference')
  expect((r['condition'],r['studyTask'],r['repetition'])==(z['condition'],z['task'],z['repetition']),id+ch+' mapping')
 expect(all(t.get('status')==200 and not t.get('errors') and not t.get('error')for t in products if t['id']==x['id']),id+' preview')
 expect(x['http']==x['rawHTTP']==200 and x['checks']==12 and x['entry']==x['isolated'] and x['entry'].endswith('/'+r['source']) and x['id'] in x['metadata'] and x['id'] in x['selected'] and x['source'].endswith('/firsts/'+id),id+' link')
 expect((id in M)==bool(x['correction']),id+' corrected')
 expect(r['timing']['actualTokens'] is None and r['timing']['costUSD'] is None and all(r['generation'][k] is None for k in ['totalTokens','inputTokens','outputTokens','costUSD']),id+' usage')
 if id in M:
  expect(x['score'].endswith('Needs repair') and r['followUp']['requiresRepair'] and x['correction'].endswith(M[id]['correctedPreview']),id+' status')
 expect(x['score'].split('\n')[0]==str(sum(p['status']=='pass' for p in c))+' / 12',id+' score')
 rows.append(dict(id=id,task=r['studyTask'],condition=r['condition'],repetition=r['repetition'],seconds=r['timing']['elapsedSeconds'],work=r['timing']['workingSeconds'],historyFields=[f.get('field') for f in r['observations']['reviewHistory']],corePass=sum(p['status']=='pass'for p in c),viewportPass=sum(p['status']=='pass'for p in v),originalBadge=x['score'].split('\n')[-1],corrected=x['correction']))
ref=calls(['git','ls-remote','origin','refs/heads/skill']).split()[0];changed=calls(['git','diff','--name-only',rev+'^',rev,'--','skills/productive-ui/']).splitlines()
expect(ref==protocol['release'] and changed==[],'formal release')
expect(dec['decision']=='reject' and dec['adopt']==False and dec['retain']=='release' and not manifest['firstResultsChanged'] and not manifest['decisionChanged'],'decision')
links=[json.loads(x) for x in (O/'links.ndjson').read_text().splitlines()]
mapurls={l['url'] for l in load(O/'link-map.json')}
bad=[a for a in links if a.get('status')!=200 or a.get('gitType')!=a.get('form')]
expect(len(bad)==1 and bad[0]['url'].endswith('/asciiflow-upstream/client/public/fonts/LICENSE.md') and bad[0]['labels']==['source'],'http')
expect(all(a['format']=='WEBP'and a['bytes']>0 for a in links if a['kind']=='image'),'image')
study=load(O/'study.json')
for z in study:
 expect(z.get('finished') and len(z['commands'])==4 and z['studyTrials']==36 and z['focusAfterBrief']['id']=='prepare-prompt' and z['focusAfterResultBrief']['name']=='Task prompt' and all(z[k]['width']==z[k]['scrollWidth'] for k in ['studyStart','runStart','brief','focusAfterBrief','focusAfterResultBrief','afterVote']),str((z['task'],z['width']))+' focus/flow')
 expect(all(z[k]['centerY']>0 and z[k]['centerY']<z['height']for k in ['focusAfterBrief','focusAfterResultBrief']),str((z['task'],z['width']))+' focus visibility')
summary=dict(revision=rev,formal=ref,protocolRelease=protocol['release'],changedInThisRevision=changed,firsts=len(raw),actualCore=dict(collections.Counter(t['status']for t in core)),actualView=dict(collections.Counter(t['status']for t in view)),failed=[{k:v[k]for k in ['id','check','viewport','status','source']}for v in view if v['status']!='pass'],decision=dec['decision'],adopt=dec['adopt'],retain=dec['retain'],usage=data['usage'],overTarget=[x['id']for x in rows if x['seconds']>900],overWork=[x['id']for x in rows if x['work']>900],observedHistory=[x['id']for x in rows if x['historyFields']],records=rows,previewImages=len([a for a in links if a['kind']=='image']),gitHubSuccess=len([a for a in links if a['kind']=='source' and a['status']==200]),reviewerMistypedExtraURL=bad,problems=problems)
dump('raw-reconciliation.json',summary);print({k:v for k,v in summary.items() if k not in ['records','reviewerMistypedExtraURL','usage']})
