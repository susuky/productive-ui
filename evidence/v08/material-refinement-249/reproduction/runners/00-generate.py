from pathlib import Path
import json, subprocess
root=Path(__file__).resolve().parents[5]
worker=root/'.artifacts/material-refinement-249'
out=root/'evidence/v08/material-refinement-249'
cases={'pickup':'field-notes','pickup-stack':'field-notes','pickup-labeled':'field-notes','pottery':'clay-shelf','pottery-labeled':'clay-shelf'}
results=[]
for variant in ['before','candidate']:
 for name,style in cases.items():
  cmd=['python3',str(worker/variant/'skills/productive-ui/scripts/design-catalog.py'),'materialize','--style',style,'--intent',str(worker/'inputs'/(name+'.json')),'--out',str(worker/'site'/variant/name)]
  result=subprocess.run(cmd,text=True,capture_output=True,cwd=root)
  (out/(variant+'-'+name+'-generate-final.log')).write_text(result.stdout+result.stderr)
  results.append({'variant':variant,'case':name,'command':cmd,'exit_code':result.returncode})
(out/'generation-final.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(results,ensure_ascii=False,indent=2))
if any(r['exit_code'] for r in results): raise SystemExit(1)
