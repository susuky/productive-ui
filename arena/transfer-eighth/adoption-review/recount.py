"""Run from arena/transfer-eighth. No author rollup or repair input."""
from pathlib import Path
from collections import Counter
from itertools import combinations, permutations
from datetime import datetime, timezone
import json,csv
read=lambda f:json.loads(Path(f).read_text())
out=Path("adoption-review")
P=read("protocol.json")
identity=read("identity-reveal.json")
plan=read("assignment-plan.json")
tasks=P["tasks"]
C=["candidate","release","no-skill","oil-ui"]
metrics=["visual","ease","overall"]
ts=lambda f:datetime.fromtimestamp(f.stat().st_mtime,timezone.utc).isoformat(timespec="milliseconds")
def first(d,keys):
 return next((d[k] for k in keys if k in d),None)
def order(d):
 return first(d,["actualOrder","observedOrder","reviewOrder","sequence"])
def timing(d):
 return first(d,["at","recordedAt","savedAt","timestamp"])
def scores(d):
 r=Counter(d)
 return {k:r[k] for k in ["win","tie","loss","unobserved"]}|{"planned":sum(r.values())}
def counts(d):
 r=Counter(d)
 return {k:r[k] for k in ["pass","fail","blocked","unobserved"]}|{"planned":sum(r.values())}
def tier(tiers,a):
 return next((j+1 for j,t in enumerate(tiers) if a in t),None)
def orientation(m,a,b,v,r):
 d=v if m=="visual" else r
 tiers=d["order" if m=="visual" else m]
 unobserved=d['unobservedPairs'] if m=="visual" else d['unobservedPairs'][m]
 aa=tier(tiers,a)
 bb=tier(tiers,b)
 if any(set(pair)=={a,b} for pair in unobserved) or None in (aa,bb):
  return aa,bb,"unobserved"
 return aa,bb,("tie" if aa==bb else "win" if aa<bb else "loss")
def aggregate(label):
 if "fail" in label:return "fail"
 if all(t=="pass" for t in label):return "pass"
 if "unobserved" in label:return "unobserved"
 return "blocked"
def iso(v):return datetime.fromisoformat(v.replace("Z","+00:00"))
pairs=[];groups=[];core=[];views=[];loss=[];different=[];subs=[];missingRefs=set()
for row in identity:
 d=Path("firsts")/row['id']
 delivery,capture,dispatch,ack=[read(d/(f+".json")) for f in ("delivery","capture","dispatch-request","dispatch-acknowledgement")]
 duration=(iso(delivery["endedAt"])-iso(delivery["startedAt"])).total_seconds()
 subs.append(row|dict(capture=capture,requestedModel=first(dispatch,["model","requestedModel"]),requestedEffort=first(dispatch,["reasoning_effort","requestedReasoning","requestedEffort","reasoning"]),requestedAt=dispatch['requestedAt'],agent=first(ack,["agent","agentName","task_name","taskName"]),actualModel=None,actualReasoning=None,actualTokens=delivery.get("actualTokens"),costUSD=delivery.get("costUSD"),selfReport={k:v for k,v in delivery.items() if 'selfreport' in k.lower()},startedAt=delivery["startedAt"],endedAt=delivery["endedAt"],elapsedSeconds=duration,queueSeconds=delivery["observedQueueSeconds"],netFromClock=round(duration-delivery["observedQueueSeconds"],3),workingSeconds=delivery["observedWorkingSeconds"],overSoft=delivery["observedWorkingSeconds"]>P["workingBudget"]["softTargetSeconds"],interventions=delivery.get("interventions")))
for t in tasks:
 checks=read(f"judging/{t}/checks.json")
 for rep in range(1,4):
  g=Path(f"reviews/{t}/group-{rep}")
  v,r,z=[read(g/(f+'.json')) for f in ('visual','rankings','results')]
  ids=sorted([x for x in identity if x["task"]==t and x["repetition"]==rep],key=lambda x:x["position"])
  byAlias={x['alias']:x for x in ids};byCond={x["condition"]:x for x in ids}
  planned=[x['alias'] for x in ids]
  observed={tag:order(d) for tag,d in (("visual",v),("rankings",r),("results",z))}
  for phase in ("visual","core"):
   firstTime={a:min(ts(f) for f in (g/phase/a).rglob('*') if f.is_file()) for a in planned}
   observed[phase+"Files"]=sorted(planned,key=firstTime.get)
   if phase=="core":begin=min(firstTime.values())
  images=list((g/"visual").glob("Y*/*x*/step-*.png*"))
  end=max(map(ts,images))
  orders=[byAlias[a]["condition"] for a in observed["results"]]
  groups.append(dict(task=t,rep=rep,directory=str(g),plannedOrder=planned,actualOrder=observed,conditionOrder=orders,asAssigned=all(value==planned for value in observed.values()),lastVisualImage=end,visualJudgment=ts(g/"visual.json"),visualStated=timing(v),firstCoreFile=begin,results=ts(g/"results.json"),ranking=ts(g/"rankings.json"),sealed=ts(g/"FINAL"),visualBeforeCore=end<=ts(g/"visual.json")<begin,visualStates=len(images),visualTiers=v["order"],easeTiers=r["ease"],overallTiers=r["overall"],selfReport=first(z,["selfReport","actualModelSelfReport","modelSelfReport","reviewerSelfReport"]),actualTokens=z.get("actualTokens"),costUSD=z.get("costUSD"),initialAttemptsOrCorrections=[k for k in z if any(w in k.lower() for w in ('correction','attempt','fail','recover','interruption'))]))
  for m in metrics:
   for left,right in combinations(C,2):
    a=byCond[left]; b=byCond[right]
    x,y,result=orientation(m,a['alias'],b['alias'],v,r)
    pairs.append(dict(task=t,group=rep,metric=m,left=left,right=right,leftId=a['id'],rightId=b['id'],leftAlias=a['alias'],rightAlias=b['alias'],leftTier=x,rightTier=y,result=result,source=str(g/("visual.json" if m=="visual" else "rankings.json"))))
  for alias,a in byAlias.items():
   product=next(o for o in z["products"] if o["alias"]==alias)
   loss.append(a|product["majorDataLoss"])
   for n,check in enumerate(checks,1):
    ident=check["id"]
    original=next(o for o in product["checks"] if o["id"]==ident)
    expected=P["viewports"] if t=="sql-workspaces" else [P["viewports"][max(n-10,0)]]
    labels=[]
    for wh in expected:
     raw=next((u for u in original['designatedViewportObservations'] if u['viewport']==wh),{})
     status=raw.get("status","unobserved")
     labels.append(status)
     references=raw.get("evidence",[])
     for f in references:
      if isinstance(f,str) and not (g/f).exists():missingRefs.add(str(g/f))
     views.append(dict(alias=alias,check=ident,task=t,condition=a["condition"],repetition=rep,viewport=wh,status=status,reference=str(g/'results.json')+'#'+alias+'/'+ident+'/'+str(wh[0]),evidenceCount=len(references)))
    row=dict(task=t,alias=alias,id=a["id"],condition=a["condition"],repetition=rep,check=ident,original=original['status'],recount=aggregate(labels),designated=labels)
    core.append(row)
    if row['original']!=row['recount']:different.append(row)
with (out/'pairs.tsv').open("w",newline="") as f:
 writer=csv.DictWriter(f,fieldnames=list(pairs[0]),delimiter="\t",lineterminator="\n")
 writer.writeheader()
 writer.writerows(pairs)
def paired(t,m,left,right):
 vals=[]
 for p in pairs:
  if p["metric"]!=m or t not in ("pooled",p['task']):continue
  if left==p["left"] and right==p['right']:vals.append(p['result'])
  if left==p["right"] and right==p['left']:vals.append({"win":"loss","loss":"win"}.get(p["result"],p["result"]))
 return scores(vals)
scopes=tasks+["pooled"]
summary={t:{m:{c:{q:paired(t,m,c,q) for q in C if q!=c} for c in C} for m in metrics} for t in scopes}
def totals(t,c,key=None):
 def select(o):return t in ("pooled",o["task"]) and c in ("all",o['condition']) and (not key or o["check"]==key)
 return {"cores":counts(o["recount"] for o in core if select(o)),"viewports":counts(o["status"] for o in views if select(o)),"originalLossFlags":sum(o["observed"] for o in loss if select(o)) if not key else None}
tot={t:{c:totals(t,c) for c in C+['all']} for t in scopes}
nr=[]
for t in tasks:
 for chk in read(f"judging/{t}/checks.json"):
  k=chk['id']; allc={c:totals(t,c,k)["cores"] for c in C}
  cand,rel=allc['candidate'],allc['release']
  resolved=all(s["pass"]+s["fail"]>0 for s in [cand,rel])
  nr.append(dict(task=t,core=k,title=chk["title"],counts=allc,observedBoth=resolved,allFailures=all(s["fail"]==3 for s in (cand,rel)),delta=cand["pass"]-rel["pass"],met=(cand['pass']>=rel['pass']) if resolved else None))
def pos(t,c):
 return dict(sorted(Counter(g['conditionOrder'].index(c)+1 for g in groups if t in ("pooled",g["task"])).items()))
where={t:{c:pos(t,c) for c in C} for t in scopes}
when={k:{t:sum(g["conditionOrder"].index(k.split(' before ')[0])<g["conditionOrder"].index(k.split(' before ')[1]) for g in groups if t in ("pooled",g['task'])) for t in scopes} for k in plan['pairwiseBefore']}
balance=dict(positions=where,before=when,observedOrderMatchesAll=all(g['asAssigned'] for g in groups),positionsMatch=json.loads(json.dumps(where['pooled']))==plan['positions'],beforeMatches=all(when[k][t]==rec[t] for k,rec in plan['pairwiseBefore'].items() for t in tasks),visualBeforeCoreFiles=all(g["visualBeforeCore"] for g in groups))
A=P['adoption']
pref={}
for m in ["visual","overall"]:
 gate=A[m]; c,q=gate["pair"]
 wins={t:summary[t][m][c][q]["win"] for t in scopes}
 pref[m]=dict(rule=gate,wins=wins,met=wins["pooled"]>=gate["minimumWins"] and all(wins[t]>=gate.get("minimumWinsPerTask",0) for t in tasks))
gates=dict(preferences=pref,perCore=all(x['met'] is True for x in nr),perTask={t:tot[t]['candidate']['cores']['pass']>=tot[t]['release']['cores']['pass'] for t in tasks},candidateLossFlags=tot['pooled']['candidate']['originalLossFlags'],preferenceReject=any(not x['met'] for x in pref.values()),efficiency="unmet")
data=dict(recountUTC=datetime.now(timezone.utc).isoformat(),basis="protocol.json, identity-reveal.json, assignment-plan.json, judging/<task>/checks.json, reviews/<task>/group-N/{visual,rankings,results}.json and firsts/<id> metadata. Original judgments only. Do not infer first-try success from a recorded check pass. Pair result from left condition's perspective.",planned=dict(submissions=36,groups=9,pairs=162,core=432,designated=720,visual=432),observed=dict(submissions=len(subs),groups=len(groups),pairs=len(pairs),core=len(core),designated=len(views),visual=sum(g['visualStates'] for g in groups)),gates=gates,adoption="reject" if gates["preferenceReject"] else "needs evidence review",preference=summary,totals=tot,nonRegression=nr,coreDiscrepancies=different,lossFlags=loss,timingAndOrder=groups,balance=balance,firsts=subs,missingLiteralEvidencePaths=sorted(missingRefs),cores=core,designated=views)
(out/"independent-results.json").write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
for k in ["observed","gates","coreDiscrepancies","balance"]:print(k,data[k])
for t in scopes:
 print(t,tot[t]["all"])
 for m in metrics: print(m,summary[t][m]['candidate'])
print('unresolved paths',len(missingRefs), sorted(missingRefs)[:10])
print('firsts',Counter((s['requestedModel'],s['requestedEffort']) for s in subs),[s['id'] for s in subs if s['overSoft']])

