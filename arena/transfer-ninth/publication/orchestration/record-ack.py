from pathlib import Path
import sys,json,datetime
BASE=Path(__file__).resolve().parent
rid,agent=sys.argv[1:3]
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
data={'recordedAt':stamp,'task_name':agent,'requestedModel':'gpt-6.3-astra','requestedReasoning':'max','fork_turns':'none','actualModel':None,'actualReasoning':None,'actualTokens':None,'costUSD':None}
(BASE/'runs'/rid/'dispatch-acknowledgement.json').write_text(json.dumps(data,indent=2)+'\n')
p=json.loads((BASE/'progress.json').read_text());next(x for x in p['runs'] if x['id']==rid).update(state='running',agent=agent,dispatchAcknowledgedAt=stamp)
(BASE/'progress.json').write_text(json.dumps(p,indent=2)+'\n')
print(json.dumps({'id':rid,'agent':agent,'recordedAt':stamp}))
