from pathlib import Path
import sys,json,traceback
D=Path('/home/nvidia/ping/productive-ui/docs/reviews/v08/atlas-evolution-174')
exec((D/'driver.py').read_text().split("print('READY atlas174'")[0],globals())
case=Path(sys.argv[1]);code=case.read_text();record={'case':str(case),'code':code}
with (E/'case-requests.jsonl').open('a') as f:f.write(json.dumps(record)+'\n')
try:exec(compile(code,str(case),'exec'),globals())
except Exception as e:
 with (E/'case-errors.jsonl').open('a') as f:f.write(json.dumps({'case':str(case),'error':str(e),'traceback':traceback.format_exc()})+'\n')
 raise
finally:cleanup()
