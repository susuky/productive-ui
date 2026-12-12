"""Render the frozen unfamiliar-domain study from published observation files."""
from pathlib import Path
import json,statistics,html
root=Path.cwd(); base=root/'docs/arena'
tasks={'seed-library':'Seed Library','studio-ledger':'Studio Ledger','audio-regions':'AudioMass regions'}
conditions={'baseline':'Productive UI · baseline','candidate':'Productive UI · candidate','frontend-design':'Frontend Design','no-skill':'No added skill'}
records=[json.loads(p.read_text()) for p in (base/'runs').glob('*.json')]
records=[r for r in records if r.get('cohort')=='unfamiliar-domains-2026-12-12']
first=[r for r in records if not r.get('replayOf')]
latest={}
for r in sorted(records,key=lambda x:x.get('generatedAt','')):
 latest[r.get('replayOf',r['id'])]=r
esc=lambda x:html.escape(str(x),quote=True)
def link(r,text):return '<a href="./?view=results&amp;run='+esc(r['id'])+'">'+esc(text)+'</a>'
rows=[]; sections=[]
for task,title in tasks.items():
 body=[]
 for condition,label in conditions.items():
  group=sorted([r for r in first if r['task']==task and r['condition']==condition],key=lambda x:x['repetition'])
  scored=[latest[r['id']] for r in group]
  original={k:sum(r.get('summary',{}).get(k,0) for r in group) for k in ['passed','failed','unassessed','total']}
  observed={k:sum(r.get('summary',{}).get(k,0) for r in scored) for k in ['passed','failed','unassessed','total']}
  times=[v for r in group if isinstance(v:=r.get('timing',{}).get('builderObservedWorkingSeconds',r.get('timing',{}).get('observedSeconds')),(int,float))]
  tokens=[r['generation']['totalTokens'] for r in group if isinstance(r.get('generation',{}).get('totalTokens'),(int,float))]
  data={'task':task,'condition':condition,'submitted':len(group),'expected':3,'originalChecks':original,'latestChecks':observed,'reportedWorkSecondsMedian':statistics.median(times) if times else None,'actualHostTokensMedian':statistics.median(tokens) if len(tokens)==len(group) and group else None,'submissions':[r['id'] for r in group]}
  data['reportedWorkSecondsCount']=len(times)
  data['observations']=[{'original':a['id'],'originalEvaluatorRevision':a['evaluatorRevision'],
                         'latest':b['id'],'latestEvaluatorRevision':b['evaluatorRevision']} for a,b in zip(group,scored)]
  rows.append(data)
  trials=' · '.join(link(r,'Trial '+str(r['repetition'])) for r in scored) or 'Awaiting submission'
  checks=str(observed['passed'])+'/'+str(observed['total'])
  if observed['failed']:checks+=' · '+str(observed['failed'])+' failed'
  if observed['unassessed']:checks+=' · '+str(observed['unassessed'])+' unassessed'
  original_note='First: '+str(original['passed'])+'/'+str(original['total'])
  if original['failed']:original_note+=' · '+str(original['failed'])+' failed'
  if original['unassessed']:original_note+=' · '+str(original['unassessed'])+' unassessed'
  interval=f"Median {data['reportedWorkSecondsMedian']:.1f} s · {len(times)}/{data['expected']} trials" if times else 'No reported duration'
  first_note='<small>'+esc(original_note)+'</small>' if original!=observed else ''
  body.append('<tr><th scope="row">'+esc(label)+'<small>'+trials+'</small><small>'+esc(interval)+'</small></th><td>'+esc(checks)+first_note+'</td></tr>')
 sections.append('<section id="'+task+'"><div class="batch-heading"><h2>'+esc(title)+'</h2><a href="task-'+task+'.html">Original brief</a></div><div class="table-scroll"><table class="batch-table"><thead><tr><th>Condition</th><th>Task checks</th></tr></thead><tbody>'+''.join(body)+'</tbody></table></div></section>')
review_path=base/'domain-review.json'
review=json.loads(review_path.read_text()) if review_path.exists() else {'pairs':[]}
judgments=review.get('pairs',[])
visual={'candidate':0,'frontend-design':0,'tie':0,'unreviewed':9-len(judgments)}
ease={'candidate':0,'frontend-design':0,'tie':0,'unreviewed':9-len(judgments)}
vrows=[]
for p in judgments:
 visual[p['visualWinner']]+=1;ease[p['taskWinner']]+=1
 vrows.append('<tr><th scope="row">'+esc(tasks[p['task']])+' · '+str(p['repetition'])+'</th><td>'+esc(conditions.get(p['taskWinner'],'Tie'))+'</td><td>'+esc(conditions.get(p['visualWinner'],'Tie'))+'</td><td><a href="'+esc(p['review'])+'">Judgment and evidence</a></td></tr>')
visual_section=('<div class="table-scroll"><table class="batch-table"><thead><tr><th>Pair</th><th>Task ease</th><th>Visual craft</th><th>Review</th></tr></thead><tbody>'+''.join(vrows)+'</tbody></table></div>') if vrows else '<p>Independent anonymous judgments are pending.</p>'
summary={'cohort':'unfamiliar-domains-2026-12-12','expectedFirstSubmissions':36,'firstSubmissions':len(first),'evaluations':len(records),'primaryBrowser':{'channel':'chrome','version':'152.0.7977.82'},'additionalBrowserEvidence':'https://github.com/susuky/productive-ui/blob/main/evidence/final-delivery-review/README.md#audiomass','rows':rows,'anonymousVisual':visual,'anonymousTaskEase':ease,'visualGate':{'requiredWins':6,'denominator':9,'observedWins':visual['candidate'],'passed':len(judgments)==9 and visual['candidate']>=6},'tokenEfficiencyGate':{'requiredReduction':0.2,'actualHostUsageAvailable':all(r['actualHostTokensMedian'] is not None and r['submitted']==3 for r in rows),'observedReduction':None,'passed':False},'method':'Frozen first sources; original observations retained. Latest label adapters replay unchanged sources. Each anonymous matched judgment covers three viewports and two states; ties stay in denominator.'}
(base/'domain-study.json').write_text(json.dumps(summary,indent=2)+'\n')
text=f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>UI design skill comparison · Productive UI Arena</title>
<meta name="description" content="Compare Productive UI, Frontend Design and an unaided coding agent across seed inventory, invoices and AudioMass. Original submissions, operated task checks and anonymous reviews.">
<link rel="canonical" href="https://susuky.github.io/productive-ui/arena/domain-study.html">
<meta property="og:title" content="UI design skill comparison · Productive UI Arena">
<meta property="og:description" content="Three unfamiliar tasks, four conditions, original submissions and anonymous design judgments.">
<meta property="og:url" content="https://susuky.github.io/productive-ui/arena/domain-study.html">
<link rel="stylesheet" href="arena.css">
<style>.study{{max-width:1100px;margin:0 auto;padding:24px}}h1{{font-size:clamp(2rem,5vw,3.5rem);line-height:1.08}}.study>section{{margin:2.5rem 0}}.study p{{max-width:78ch;line-height:1.6}}.table-scroll{{overflow-x:auto}}.batch-table th,.batch-table td{{word-break:normal;overflow-wrap:normal}}.batch-table th:first-child{{width:60%}}.batch-table small{{display:block;margin-top:.35rem;font-weight:400}}.study a{{text-underline-offset:.2em}}.lead{{font-size:1.15rem}}.facts{{grid-template-columns:repeat(auto-fit,minmax(115px,1fr))}}@media(max-width:480px){{.study{{padding:16px}}.batch-table th,.batch-table td{{padding:10px 8px}}}}</style></head>
<body><main class="study"><a href="./?view=results">← Arena</a><h1>Three unfamiliar domains</h1>
<p class="lead">Three tasks, four conditions and three independent submissions each. Operated outcomes and anonymous design judgments.</p>
<dl class="facts"><div><dt>First submissions</dt><dd>{len(first)} / 36</dd></div><div><dt>Model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>600 seconds · unenforced</dd></div><div><dt>Browser</dt><dd>Chrome 152.0.7977.82</dd></div><div><dt>Host token usage</dt><dd>Unavailable</dd></div></dl>
{''.join(sections)}
<section><h2>Anonymous comparisons</h2><p>Each of the nine matched pairs compares the frozen Productive UI candidate with Frontend Design. Fresh gpt-6.3-astra reviewers see A and B at the same viewport and state, operate the products, then save task-ease and visual-craft decisions before identity reveal. Each reviewer covers one repetition across the three tasks. The required visual result is six wins out of nine; ties remain in the denominator.</p>{visual_section}</section>
<section><h2>Read the evidence</h2><p>The matched checks use Chrome 152.0.7977.82. Original AudioMass zero-crossing selection snaps one endpoint a sample later in Chromium 159. The saved region preserves that selected endpoint. <a href="https://github.com/susuky/productive-ui/blob/main/evidence/final-delivery-review/README.md#audiomass">Independent browser observations</a> retain the first failure and the same inputs with snapping disabled.</p><p>Trial links open the observation counted in the table. Each replay links to the original result, including selector failures and interrupted checks. Replays use the same first submission.</p><p>Work medians use the durations builders reported, including tool waits. Three Seed Library medians use only trials 2 and 3. The first baseline trial has an upper bound and an estimate. The first Frontend Design and no-skill trials have timestamps only through the last browser check. All trials count toward task results. Actual model-token fields remain null, so the 20% token-efficiency target is unresolved.</p>
<div class="links"><a href="domain-study.json">Study data</a><a href="https://github.com/susuky/productive-ui/blob/main/arena/DOMAIN_TASKS.md">Conditions and sources</a><a href="https://github.com/susuky/productive-ui/blob/main/arena/domain-protocol.json">Frozen semantic checks</a><a href="https://github.com/susuky/productive-ui/blob/main/arena/README.md">Reproduce a run</a></div></section>
</main></body></html>"""
(base/'domain-study.html').write_text(text+'\n')
print(json.dumps({'firstSubmissions':len(first),'evaluations':len(records),'judgments':len(judgments),'visualWins':visual['candidate']}))
