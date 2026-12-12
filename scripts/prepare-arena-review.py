"""Prepare anonymous matched review inputs from frozen original submissions.
Run from the repository root: python3 scripts/prepare-arena-review.py
Private mapping stays in .artifacts until reviewers save judgments.
"""
from pathlib import Path
import json,random,shutil,datetime,argparse
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--mapping',help='Published mapping to recreate the originally reviewed pairs')
parser.add_argument('--output',default='.artifacts/arena-blind')
parser.add_argument('--protocol',default='arena/domain-protocol.json')
parser.add_argument('--task-root',default='arena/tasks')
parser.add_argument('--pair-prefix',default='pair')
args=parser.parse_args()
root=Path.cwd()
out=root/args.output
out.mkdir(parents=True,exist_ok=True)
mapping=out/'mapping.json'
protocol=json.loads((root/args.protocol).read_text())
tasks=list(protocol['tasks'])
if args.mapping:
    plan=json.loads((root/args.mapping).read_text())
elif mapping.exists():
    plan=json.loads(mapping.read_text())
else:
    order=[True]*5+[False]*4
    random.SystemRandom().shuffle(order)
    plan={'createdAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'cohort':protocol['cohort'],'method':'Nine declared matched pairs. Randomized A/B assignment, balanced 5/4. Preserve assignment across later preparation. Reveal after saved verdicts.','pairs':[]}
    for rep in range(1,4):
        for task in tasks:
            n=len(plan['pairs'])
            plan['pairs'].append({'id':f'{args.pair_prefix}-{n+1:02d}','task':task,'repetition':rep,'A':'candidate' if order[n] else 'frontend-design','B':'frontend-design' if order[n] else 'candidate'})
    mapping.write_text(json.dumps(plan,indent=2)+'\n')
latest={}
by_id={}
for p in (root/'docs/arena/runs').glob('*.json'):
    d=json.loads(p.read_text())
    if d.get('cohort')!=plan['cohort'] or d.get('condition') not in ['candidate','frontend-design']:continue
    by_id[d['id']]=(d,p)
    key=(d['task'],d['repetition'],d['condition'])
    if key not in latest or d['generatedAt']>latest[key][0]['generatedAt']:latest[key]=(d,p)
instructions="""# Independent anonymous comparison

Read TASK.md and review.json. A and B are frozen first submissions. Judge their rendered behavior without inspecting source, parent directories, run reports, skill names, author notes, conditions or evaluator scores.

Inspect both sides in the same six supplied states (initial/active at 1440x900, 390x640 and 320x480). Use a temporary loopback static server and a separate fresh browser context for each side. Operate the main user task, correction/recovery and reload on desktop and the short phone; use the keyboard. The source entry for each side is in review.json. Close your own server and browser afterward.

Save verdict.json before identity reveal. Report taskPreference and visualPreference separately as A, B or tie. Give concrete visible reasons covering both sides, and record any task failure with its action and observed result. Do not infer skill identity. A tie is a valid judgment. Each pair produces one overall judgment across all six matched views, with viewport-specific observations. Include reviewedAt, actual tools/model, evidence inspected and main journeys performed. Write a concise review.md explaining the decision. Do not modify A, B or the supplied screenshots.
"""
for row in plan['pairs']:
    dest=out/row['id']
    if dest.exists():
        print(row['id'],'already prepared');continue
    arms={side:by_id.get(row.get('observations',{}).get(side,{}).get('run')) or latest.get((row['task'],row['repetition'],row[side])) for side in ['A','B']}
    if not all(arms.values()):
        print(row['id'],'waiting for both submissions');continue
    versions=[arms[x][0]['evaluatorRevision'] for x in ['A','B']]
    if len(set(versions))!=1:
        print(row['id'],'waiting for matching evaluator versions',versions);continue
    missing=[{'side':side,'state':state,'viewport':view} for side,(data,report) in arms.items()
             for state,key in [('initial','screenshots'),('active','activeScreenshots')]
             for view in ['desktop','mobile','short'] if not data.get(key,{}).get(view)]
    if missing:
        print(row['id'],'waiting for all supplied screenshot states');continue
    dest.mkdir()
    (dest/'TASK.md').write_text((root/args.task_root/row['task']/'TASK.md').read_text())
    (dest/'REVIEW.md').write_text(instructions)
    info={'id':row['id'],'viewports':{'desktop':[1440,900],'mobile':[390,640],'short':[320,480]},'states':['initial','active'],'sides':{}}
    row['observations']={}
    for side,(data,report) in arms.items():
        source=root/data['candidate']
        shutil.copytree(source,dest/side,ignore=shutil.ignore_patterns('__pycache__','node_modules','.git'))
        shots={}
        for state,key in [('initial','screenshots'),('active','activeScreenshots')]:
            shots[state]={}
            for viewport in ['desktop','mobile','short']:
                rel=data.get(key,{}).get(viewport)
                if rel:
                    filename=f'{side}-{viewport}-{state}.png'
                    shutil.copyfile(report.parent.parent/rel,dest/filename)
                    shots[state][viewport]=filename
                else:shots[state][viewport]=None
        info['sides'][side]={'entry':side+'/'+data.get('entry','index.html'),'screenshots':shots}
        row['observations'][side]={'run':data['id'],'originalSubmission':data.get('replayOf',data['id']),'evaluatorRevision':data['evaluatorRevision'],'report':str(report.relative_to(root))}
    (dest/'review.json').write_text(json.dumps(info,indent=2)+'\n')
    print(row['id'],'prepared')
mapping.write_text(json.dumps(plan,indent=2)+'\n')
