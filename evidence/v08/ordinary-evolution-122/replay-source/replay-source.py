from pathlib import Path
import json,subprocess,shutil,sys
R=Path.cwd();D=R/'docs/reviews/v08/ordinary-evolution-122';E=R/'evidence/v08/ordinary-evolution-122';W=R/'.artifacts/ordinary-evolution-122'
rows=json.loads((D/'source-manifest.json').read_text());out=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else W/'source-replay'
assert not out.exists(),str(out)
try:
 for row in rows:
  p=out/row['successor'];p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((R/row['preimage']).read_bytes())
 run=subprocess.run(['patch','--batch','-p1','-i',str(D/'source.patch')],cwd=out,capture_output=True,text=True)
 comparisons=[dict(path=row['successor'],equalsFrozenSuccessor=(out/row['successor']).read_bytes()==(R/row['successor']).read_bytes(),equalsAfterSnapshot=(out/row['successor']).read_bytes()==(R/row['afterSnapshot']).read_bytes()) for row in rows]
 result=dict(command=['patch','--batch','-p1','-i',str(D/'source.patch')],exitCode=run.returncode,stdout=run.stdout,stderr=run.stderr,comparisons=comparisons)
 (E/'source-patch-replay.json').write_text(json.dumps(result,indent=2)+'\n')
 assert run.returncode==0 and all(x['equalsFrozenSuccessor'] and x['equalsAfterSnapshot'] for x in comparisons)
 print(json.dumps(dict(patched=True,filesCompared=len(comparisons),allExact=True)))
finally:
 if out.exists():shutil.rmtree(out)
