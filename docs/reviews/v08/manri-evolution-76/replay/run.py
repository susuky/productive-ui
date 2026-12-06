from pathlib import Path
import sys,shutil,subprocess,urllib.request,json
ROOT=Path(__file__).resolve().parents[5]
REPLAY=Path(__file__).resolve().parent
ART=ROOT/'.artifacts/manri-evolution-76'
EV=ROOT/'evidence/v08/manri-evolution-76'
ART.mkdir(parents=True,exist_ok=True);EV.mkdir(parents=True,exist_ok=True)
assert (ROOT/'docs/studies/plain-brief-photography/refinement-5/index.html').exists()
assert urllib.request.urlopen('http://127.0.0.1:19544/',timeout=10).status==200
for source in REPLAY.glob('*.py'):
 if source.name!='run.py':shutil.copyfile(source,ART/source.name)
frozen=ROOT/'docs/studies/plain-brief-photography/refinement-6'
if frozen.exists():shutil.rmtree(frozen)
steps=[
 ['compose.py'],['composition-replay.py'],['implement.py'],['finalize-mailto.py'],
 ['functional-replay.py'],['responsive-replay.py'],['platform-replay.py'],
 ['package-final-replay.py','--package-only']]
outcomes=[]
try:
 for stage in steps:
  print('RUN '+stage[0],flush=True)
  result=subprocess.run([sys.executable,str(ART/stage[0]),*stage[1:]],cwd=ROOT)
  outcomes.append({'script':stage,'exitCode':result.returncode})
  (EV/'replay-run-outcomes.json').write_text(json.dumps(outcomes,indent=2))
  if result.returncode:raise SystemExit(result.returncode)
finally:
 # Each stage closes its own browser before returning. Remove only this task's profiles.
 for directory in ART.glob('profile-*'):
  if directory.is_dir():shutil.rmtree(directory)
print('Complete MANRI6 replay finished. Shared preview retained.',flush=True)
