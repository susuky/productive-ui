"""Render the frozen unfamiliar-domain study from published observation files."""
from pathlib import Path
import json,statistics,html,argparse
from datetime import datetime
parser=argparse.ArgumentParser(description=__doc__)
choice=parser.add_mutually_exclusive_group()
choice.add_argument('--confirmation',action='store_true')
choice.add_argument('--third',action='store_true')
choice.add_argument('--fourth',action='store_true')
args=parser.parse_args(); confirmation=args.confirmation; third=args.third; fourth=args.fourth
root=Path.cwd(); base=root/'docs/arena'
cohort='unfamiliar-domain-confirmation-2026-12-12' if confirmation else 'unfamiliar-domains-2026-12-12'
study_name='confirmation-study' if confirmation else 'domain-study'
review_name='confirmation-review' if confirmation else 'domain-review'
expected=18 if confirmation else 36
tasks=({'observing-night':'Observing Night','fossil-catalog':'Fossil Catalog','path-alternatives':'Path Alternatives'} if confirmation else {'seed-library':'Seed Library','studio-ledger':'Studio Ledger','audio-regions':'AudioMass regions'})
conditions=({'candidate':'Productive UI · working-state revision','frontend-design':'Frontend Design'} if confirmation else {'baseline':'Productive UI · baseline','candidate':'Productive UI · candidate','frontend-design':'Frontend Design','no-skill':'No added skill'})
headline='Three new domains' if confirmation else 'Three unfamiliar domains'
lead='A prospectively frozen confirmation: three new tasks, two conditions and three independent submissions each.' if confirmation else 'Three tasks, four conditions and three independent submissions each. Operated outcomes and anonymous design judgments.'
page_title='Confirmation · UI design skill comparison' if confirmation else 'UI design skill comparison'
description='Compare two frozen design skills across an observing plan, specimen catalog and existing SVG path editor. Original sources, task outcomes and anonymous judgments.' if confirmation else 'Compare Productive UI, Frontend Design and an unaided coding agent across seed inventory, invoices and AudioMass. Original submissions, operated task checks and anonymous reviews.'
protocol_path='arena/confirmation/protocol.json' if confirmation else 'arena/domain-protocol.json'
conditions_path='arena/confirmation/README.md' if confirmation else 'arena/DOMAIN_TASKS.md'
if third:
 cohort='unfamiliar-domain-third-2026-12-12'
 study_name='third-study';review_name='third-review';expected=18
 tasks={'seating-plan':'Winter Supper','night-rail':'Lantern Rail','contrast-palette':'Contrast Ratio palette'}
 conditions={'candidate':'Productive UI · art-direction revision','frontend-design':'Frontend Design'}
 headline='Design around the work'
 lead='Three fresh domains, two frozen guides and three independent submissions each.'
 page_title='Third study · UI design skill comparison'
 description='Compare two design skills on a seating plan, midnight rail transfer and an existing contrast calculator. Frozen inputs, first outputs and anonymous judgments.'
 protocol_path='arena/third-cohort/protocol.json';conditions_path='arena/third-cohort/README.md'

if fourth:
 cohort='unfamiliar-domain-fourth-2026-12-12'
 study_name='fourth-study';review_name='fourth-review';expected=18
 tasks={'court-score':'Court Score','bakery-pickup':'Crumb pickups','trail-signs':'Heron Marsh signs'}
 conditions={'candidate':'Productive UI · result composition','frontend-design':'Frontend Design'}
 headline='Compose the useful result'
 lead='Three new tasks, two frozen guides and three independent first submissions each.'
 page_title='Fourth study · UI design skill comparison'
 description='Compare two design skills on a match scorekeeper, partial bakery pickups and a mature QR generator. Frozen first outputs, original failures and anonymous judgments.'
 protocol_path='arena/fourth-cohort/protocol.json';conditions_path='arena/fourth-cohort/README.md'

records=[json.loads(p.read_text()) for p in (base/'runs').glob('*.json')]
records=[r for r in records if r.get('cohort')==cohort]
first=[r for r in records if not r.get('replayOf')]
latest={}
for r in sorted(records,key=lambda x:x.get('generatedAt','')):
 latest[r.get('replayOf',r['id'])]=r
esc=lambda x:html.escape(str(x),quote=True)
def link(r,text):return '<a href="./?view=results&amp;run='+esc(r['id'])+'">'+esc(text)+'</a>'
def reported_work_seconds(r):
 t=r.get('timing') or r
 seconds=t.get('builderObservedWorkingSeconds',t.get('observedSeconds'))
 if isinstance(seconds,(int,float)):return seconds
 if confirmation or third or fourth:
  seconds=r.get('elapsedSeconds')
  if isinstance(seconds,(int,float)):return seconds
  if r.get('startedAt') and r.get('finishedAt'):
   return (datetime.fromisoformat(r['finishedAt'].replace('Z','+00:00'))-datetime.fromisoformat(r['startedAt'].replace('Z','+00:00'))).total_seconds()
 return None
rows=[]; sections=[]
for task,title in tasks.items():
 body=[]
 for condition,label in conditions.items():
  group=sorted([r for r in first if r['task']==task and r['condition']==condition],key=lambda x:x['repetition'])
  scored=[latest[r['id']] for r in group]
  original={k:sum(r.get('summary',{}).get(k,0) for r in group) for k in ['passed','failed','unassessed','total']}
  observed={k:sum(r.get('summary',{}).get(k,0) for r in scored) for k in ['passed','failed','unassessed','total']}
  times=[v for r in group if isinstance(v:=reported_work_seconds(r),(int,float))]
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
review_path=base/(review_name+'.json')
review=json.loads(review_path.read_text()) if review_path.exists() else {'pairs':[]}
judgments=review.get('pairs',[])
visual={'candidate':0,'frontend-design':0,'tie':0,'unreviewed':9-len(judgments)}
ease={'candidate':0,'frontend-design':0,'tie':0,'unreviewed':9-len(judgments)}
vrows=[]
for p in judgments:
 visual[p['visualWinner']]+=1;ease[p['taskWinner']]+=1
 vrows.append('<tr><th scope="row">'+esc(tasks[p['task']])+' · '+str(p['repetition'])+'</th><td>'+esc(conditions.get(p['taskWinner'],'Tie'))+'</td><td>'+esc(conditions.get(p['visualWinner'],'Tie'))+'</td><td><a href="'+esc(p['review'])+'">Judgment and evidence</a></td></tr>')
visual_section=('<div class="table-scroll"><table class="batch-table"><thead><tr><th>Pair</th><th>Task ease</th><th>Visual craft</th><th>Review</th></tr></thead><tbody>'+''.join(vrows)+'</tbody></table></div>') if vrows else '<p>Independent anonymous judgments are pending.</p>'
summary={'cohort':cohort,'expectedFirstSubmissions':expected,'firstSubmissions':len(first),'evaluations':len(records),'primaryBrowser':{'channel':'chrome','version':'152.0.7977.82'},'additionalBrowserEvidence':'https://github.com/susuky/productive-ui/blob/main/evidence/final-delivery-review/README.md#audiomass','rows':rows,'anonymousVisual':visual,'anonymousTaskEase':ease,'visualGate':{'requiredWins':6,'denominator':9,'observedWins':visual['candidate'],'passed':len(judgments)==9 and visual['candidate']>=6},'tokenEfficiencyGate':{'requiredReduction':0.2,'actualHostUsageAvailable':all(r['actualHostTokensMedian'] is not None and r['submitted']==3 for r in rows),'observedReduction':None,'passed':False},'method':'Frozen first sources; original observations retained. Latest label adapters replay unchanged sources. Each anonymous matched judgment covers three viewports and two states; ties stay in denominator.'}
if confirmation:
 summary.pop('additionalBrowserEvidence',None)
 summary['tokenEfficiencyGate']={'evaluated':False,'actualHostUsageAvailable':False,'claim':None}
 summary['priorStudy']='domain-study.json'
 summary['candidateRevision']='2acf85339c8076d8aab00a7fafdab193e7073727'
if third:
 summary.pop('additionalBrowserEvidence',None)
 summary['tokenEfficiencyGate']={'evaluated':False,'actualHostUsageAvailable':False,'claim':None}
 summary['priorStudies']=['domain-study.json','confirmation-study.json']
 summary['candidateRevision']='87d1323db3dd2cccdae414ac16d62bcd4809533d'
if fourth:
 summary.pop('additionalBrowserEvidence',None)
 summary['tokenEfficiencyGate']={'evaluated':False,'actualHostUsageAvailable':False,'claim':None}
 summary['priorStudies']=['domain-study.json','confirmation-study.json','third-study.json']
 summary['candidateRevision']='958a1dc0cb468653099e964623c32ff7425d69c3'
(base/(study_name+'.json')).write_text(json.dumps(summary,indent=2)+'\n')
evidence_text='<p>The <a href="domain-study.html">first study</a> remains available with all 36 original submissions and its three visual wins out of nine. This confirmation uses three new domains after the working-state guidance revision. Tasks, outcomes, viewports, repetitions and the same six-of-nine visual target were fixed before these builders began.</p><p>Trial links open the latest observation of each unchanged first source. Original observations, label-adapter corrections and downloadable files remain linked from each result. The two named alternatives extend the actual pinned Angular SvgPathEditor.</p><p>Recorded durations include inspection, implementation, checks and tool waits. Host token fields remain null. Token efficiency was not evaluated in this confirmation.</p>' if confirmation else '<p>The matched checks use Chrome 152.0.7977.82. Original AudioMass zero-crossing selection snaps one endpoint a sample later in Chromium 159. The saved region preserves that selected endpoint. <a href="https://github.com/susuky/productive-ui/blob/main/evidence/final-delivery-review/README.md#audiomass">Independent browser observations</a> retain the first failure and the same inputs with snapping disabled.</p><p>Trial links open the observation counted in the table. Each replay links to the original result, including selector failures and interrupted checks. Replays use the same first submission.</p><p>Work medians use the durations builders reported, including tool waits. Three Seed Library medians use only trials 2 and 3. The first baseline trial has an upper bound and an estimate. The first Frontend Design and no-skill trials have timestamps only through the last browser check. All trials count toward task results. Actual model-token fields remain null, so the 20% token-efficiency target is unresolved.</p>\n'
if not confirmation and not third and not fourth:
 evidence_text+='<p>A separate <a href="confirmation-study.html">confirmation study</a> tests the revised working-state guidance on three new tasks. Its submissions and judgments stay separate from this first cohort.</p>'
if third:
 evidence_text='<p>The <a href="domain-study.html">first study</a> and <a href="confirmation-study.html">second study</a> each recorded three visual wins out of nine. Their first submissions, failures and judgments remain available. This third cohort evaluates a new art-direction revision on tasks prepared independently before these builders began.</p><p>Trial links open the latest observation of each frozen first source. First outcomes, corrections and actual downloads remain linked. The palette task extends the pinned MIT-licensed Contrast Ratio calculator.</p><p>All trials use the same 600-second soft working target and fresh gpt-6.3-astra/max contexts. Working intervals include inspection, implementation, checks and tool waits; each trial records its clock, assistance and interruptions. Exposed host tokens, cost and inference-only time stay separate and null when unavailable.</p>'
if fourth:
 evidence_text='<p>The <a href="domain-study.html">first</a>, <a href="confirmation-study.html">second</a> and <a href="third-study.html">third</a> cohorts each recorded three candidate visual wins out of nine. Their complete first submissions and judgments remain available. This adaptive development trial tests a changed composition method on three domains selected before any fourth output.</p><p>The same 600-second soft working target covers reading, design, implementation, checks, waits and reporting. Fresh gpt-6.3-astra/max builders receive one ordinary request and the assigned guide. All eighteen first outputs and nine judgments count, including incomplete or tied results. Timing and assistance remain visible per run. Actual host token usage remains unavailable.</p><p>The bakery trial preserves a real edit made in its working starter. The sign sheet extends the pinned MIT-licensed Project Nayuki generator, retaining its expert controls. An independent decoder reads actual rendered and downloaded QR symbols, including the offline printed sheet.</p>'
text=f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{page_title} · Productive UI Arena</title>
<meta name="description" content="{description}">
<link rel="canonical" href="https://susuky.github.io/productive-ui/arena/{study_name}.html">
<meta property="og:title" content="{page_title} · Productive UI Arena">
<meta property="og:description" content="{description}">
<meta property="og:url" content="https://susuky.github.io/productive-ui/arena/{study_name}.html">
<link rel="stylesheet" href="arena.css">
<style>.study{{max-width:1100px;margin:0 auto;padding:24px}}h1{{font-size:clamp(2rem,5vw,3.5rem);line-height:1.08}}.study>section{{margin:2.5rem 0}}.study p{{max-width:78ch;line-height:1.6}}.table-scroll{{overflow-x:auto}}.batch-table th,.batch-table td{{word-break:normal;overflow-wrap:normal}}.batch-table th:first-child{{width:60%}}.batch-table small{{display:block;margin-top:.35rem;font-weight:400}}.study a{{text-underline-offset:.2em}}.lead{{font-size:1.15rem}}.facts{{grid-template-columns:repeat(auto-fit,minmax(115px,1fr))}}@media(max-width:480px){{.study{{padding:16px}}.batch-table th,.batch-table td{{padding:10px 8px}}}}</style></head>
<body><main class="study"><a href="./?view=results">← Arena</a><h1>{headline}</h1>
<p class="lead">{lead}</p>
<dl class="facts"><div><dt>First submissions</dt><dd>{len(first)} / {expected}</dd></div><div><dt>Model</dt><dd>gpt-6.3-astra · max</dd></div><div><dt>Working target</dt><dd>600 seconds · unenforced</dd></div><div><dt>Browser</dt><dd>Chrome 152.0.7977.82</dd></div><div><dt>Host token usage</dt><dd>Unavailable</dd></div></dl>
{''.join(sections)}
<section><h2>Anonymous comparisons</h2><p>Each of the nine matched pairs compares the frozen Productive UI candidate with Frontend Design. Fresh gpt-6.3-astra reviewers see A and B at the same viewport and state, operate the products, then save task-ease and visual-craft decisions before identity reveal. Each reviewer covers one repetition across the three tasks. The required visual result is six wins out of nine; ties remain in the denominator.</p>{visual_section}</section>
<section><h2>Read the evidence</h2>{evidence_text}
<div class="links"><a href="{study_name}.json">Study data</a><a href="https://github.com/susuky/productive-ui/blob/main/{conditions_path}">Conditions and sources</a><a href="https://github.com/susuky/productive-ui/blob/main/{protocol_path}">Frozen semantic checks</a><a href="https://github.com/susuky/productive-ui/blob/main/arena/README.md">Reproduce a run</a></div></section>
</main></body></html>"""
(base/(study_name+'.html')).write_text(text+'\n')
print(json.dumps({'firstSubmissions':len(first),'evaluations':len(records),'judgments':len(judgments),'visualWins':visual['candidate']}))
