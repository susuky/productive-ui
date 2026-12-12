from pathlib import Path
import json,datetime
root=Path(__file__).resolve().parents[1]
batch=json.loads((root/'docs/arena/v08/batch.json').read_text())
entries=json.loads((root/'docs/arena/v08/entry-captures.json').read_text())['records']
names={'no-skill':'No skill','productive-ui':'Productive UI','modern-web-guidance':'Modern Web Guidance','stitch-skills':'Stitch skills','jakub-skills':'Jakub skills','taste-skill':'Taste skill','impeccable':'Impeccable','ui-ux-pro-max':'UI UX Pro Max','hallmark':'Hallmark','diagram-design':'Diagram Design','apple-design':'Apple Design'}
rows=[]
for arm,name in names.items():
 trials=[]
 for run in batch['runs']:
  if run['arm']!=arm:continue
  item={k:run.get(k) for k in ['id','repetition','status','generation','summary','dependency','evaluatedAt']}
  item['report']='runs/'+run['id']+'.json' if run.get('evaluatedAt') else None
  if not item['summary']:
   generation=json.loads((root/'docs/arena/v08'/(run['id']+'-generation.json')).read_text())
   item.update({key:run[key] for key in ('model','skillRevision','budget')})
   item['completedAt']=generation['completedAt']
  trials.append(item)
 completed=[t for t in trials if t.get('summary')]
 rows.append({'arm':arm,'name':name,'trials':trials,'evaluated':len(completed),'passed':sum(t['summary']['passed'] for t in completed),'total':sum(t['summary']['total'] for t in completed)})
result={'generatedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':'Fresh independent agent contexts, original eight-record queue, host-provided model, same tools and requested 360-second target. Actual time is recorded; the target is not enforced. Initial outputs remain frozen.','evaluator':'queue-v1.4.5','protocol':'v08/protocol.md','rows':rows,'interpretation':{'scores':'Eleven declared task checks per completed trial; these are functional and rendered-usability gates, not an aesthetic score.','sharedCause':'Storage failures may affect both failed-save feedback and the uncaught-error check. Raw observations show the cause.','dependencies':'Stitch generation requires the unavailable Stitch MCP service; dependency outcomes have no product score.','specialists':'Each arm is measured on this release-queue task. Diagram Design and Modern Web Guidance retain their specialist scope.'}}
(root/'docs/arena/v08/results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
(root/'docs/arena/v08/batch-data.js').write_text('window.ARENA_BATCH = '+json.dumps(result,ensure_ascii=False)+';\nwindow.ARENA_ENTRIES = '+json.dumps(entries,ensure_ascii=False)+';\n')
print(json.dumps({'evaluated':sum(r['evaluated'] for r in rows),'attempts':sum(t.get('status') in ['completed','dependency-unavailable'] for r in rows for t in r['trials'])}))
