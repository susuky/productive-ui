from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess,ast
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-130'
E=R/'evidence/v08/release-checks/integration-130'
W122=R/'.artifacts/ordinary-evolution-122'
archive=R/'evidence/v08/ordinary-evolution-122/replay-source'
archive.mkdir(parents=True,exist_ok=True)
records=[]
for source in sorted(W122.iterdir()):
 if source.is_file() and source.suffix in ('.cjs','.py','.js'):
  target=archive/source.name
  if target.exists():assert target.read_bytes()==source.read_bytes(),str(target)
  else:target.write_bytes(source.read_bytes())
  records.append(dict(source=str(source.relative_to(R)),archive=str(target.relative_to(R)),bytes=source.stat().st_size,exact=True))
readme="""# Ordinary122 replay sources

These are exact copies of the implementation, correction and native-proof source files used for ordinary-evolution-122. The original source files, failures, per-stage observations and frozen report remain unchanged.

## Evidence and execution

- The individual native browser helpers were executed to create the recorded evidence in the parent directory.
- `replay-source.py` was executed: all 16 files reconstructed from the original preimages and patch equaled the frozen successor files.
- `replay-proof.cjs` composes the executed helpers into one command. It received a syntax check; this assembled command has not been run end to end.
- The later canonical integration has an executed, separate native replay in `docs/reviews/v08/release-checks/integration-130/canonical/replay122.py`, with its full raw output under `evidence/v08/release-checks/integration-130/canonical122`.
- `driver.cjs` is the original interactive execution harness, archived for provenance. It is not the standalone replay entry point.

## Running the archived helpers

From the repository root, use the existing Node environment with Playwright installed. Serve `docs` at `http://127.0.0.1:19544` (do not stop or replace an existing service there). The source records the exact Chromium executable used on the original workstation in `browser-helpers.cjs`; select an installed Chromium executable in a working copy when reproducing elsewhere.

```sh
python3 evidence/v08/ordinary-evolution-122/replay-source/replay-source.py
node evidence/v08/ordinary-evolution-122/replay-source/replay-proof.cjs .artifacts/ordinary122-proof-replay
```

The browser orchestrator requires a new output directory, uses the original full ordinary117 native files, and visits frozen A/B routes. It creates owned temporary profiles and removes those profiles when finished. Source-patch replay writes its result beside the original evidence; use a working copy if retaining every existing receipt is required.

The original report describes the actual staged execution, failures, native timestamp changes, full text and relationships, true text doubling, and whole-browser offline procedure. These source files add an inspectable replay route; they do not change any score.
"""
(archive/'README.md').write_text(readme)
(archive/'source-inventory.json').write_text(json.dumps(records,indent=2)+'\n')
checks=[]
for p in archive.glob('*.cjs'):
 run=subprocess.run(['node','--check',str(p)],cwd=R,text=True,capture_output=True)
 checks.append(dict(file=str(p.relative_to(R)),exitCode=run.returncode,stdout=run.stdout,stderr=run.stderr))
for p in archive.glob('*.py'):
 ast.parse(p.read_text());checks.append(dict(file=str(p.relative_to(R)),syntax='Python AST',exitCode=0))
assert all(c['exitCode']==0 for c in checks)
(E/'ordinary122-replay-source-archive.json').write_text(json.dumps(dict(at=datetime.now(timezone.utc).isoformat(),files=records,checks=checks,sourceBytesEqual=True,assembledBrowserReplayExecuted=False),indent=2)+'\n')
print(json.dumps(dict(archived=len(records),bytes=sum(r['bytes'] for r in records),syntaxChecks=len(checks),exact=True,assembledBrowserReplayExecuted=False)))
