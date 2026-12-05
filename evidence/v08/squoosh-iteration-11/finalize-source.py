from pathlib import Path
import shutil, subprocess, difflib, json, re, os, signal, time, urllib.request

ROOT=Path('/home/nvidia/ping/productive-ui')
I11=ROOT/'docs/studies/squoosh/v08/iteration-11'
R3=ROOT/'docs/studies/editable-diagram/refinement-3'
SE=ROOT/'evidence/v08/squoosh-iteration-11'
DE=ROOT/'evidence/v08/editable-diagram-refinement-3'
(SE/'prototypes').mkdir(exist_ok=True)
(DE/'prototypes').mkdir(exist_ok=True)
shutil.copy2(I11/'prepare-candidate.py',SE/'prototypes/prepare-initial.py')
shutil.move(str(I11/'refine-short-header.py'),str(SE/'prototypes/refine-short-header.py'))
shutil.move(str(R3/'prepare-candidate.py'),str(DE/'prototypes/prepare-candidate.py'))
(I11/'prepare-candidate.py').write_text('''#!/usr/bin/env python3
"""Build iteration 11 from a frozen iteration 10 checkout and six CSS overlays."""
from argparse import ArgumentParser
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[5]
DOC = Path(__file__).resolve().parent

def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--base", type=Path, default=ROOT / ".artifacts/v08/squoosh-iteration-10-after")
    parser.add_argument("--runtime", type=Path, default=ROOT / "evidence/v08/squoosh-iteration-11/runtime")
    args = parser.parse_args()
    base, runtime = args.base.resolve(), args.runtime.resolve()
    if runtime.exists():
        parser.error("Runtime already exists; choose a fresh --runtime path for a new build.")
    shutil.copytree(base, runtime, symlinks=True, ignore=shutil.ignore_patterns("node_modules", ".git", "build", ".tmp"))
    dependencies = base / "node_modules"
    if dependencies.exists():
        (runtime / "node_modules").symlink_to(dependencies.resolve(), target_is_directory=True)
    else:
        subprocess.run(["npm", "ci"], cwd=runtime, check=True)
    for source in (DOC / "source").rglob("*"):
        if source.is_file():
            target = runtime / source.relative_to(DOC / "source")
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    subprocess.run(["npm", "run", "build"], cwd=runtime, check=True)
    print(f"Built {runtime / 'build'}")

if __name__ == "__main__":
    main()
''')
serve=(I11/'serve.py').read_text().replace('Serve a frozen Squoosh build','Serve the iteration 11 Squoosh build').replace('default=5934','default=5944')
(I11/'serve.py').write_text(serve)
parts=[]
for relative in ['source/composition.py','source/build-diagram.py','output/native-text-metrics.json']:
    before=ROOT/'docs/studies/editable-diagram/refinement-2'/relative
    after=R3/relative
    parts.extend(difflib.unified_diff(before.read_text().splitlines(True),after.read_text().splitlines(True),fromfile='refinement-2/'+relative,tofile='refinement-3/'+relative))
(R3/'source.patch').write_text(''.join(parts))
# Restart only this candidate's server, preserving its completed request log.
old_server_pid=3492822
old_command=Path(f'/proc/{old_server_pid}/cmdline').read_bytes().decode().replace('\0',' ')
assert 'iteration-11/serve.py' in old_command and '5944' in old_command, old_command
os.kill(old_server_pid,signal.SIGTERM)
for attempt in range(30):
    if not Path(f'/proc/{old_server_pid}').exists(): break
    time.sleep(.1)
live_log=SE/'runtime/server-live.log'
with live_log.open('ab') as log:
    current_server=subprocess.Popen(
        ['/home/nvidia/miniforge3/bin/python','-u',str(I11/'serve.py'),str(SE/'runtime/build'),'--port','5944'],
        cwd=ROOT,stdin=subprocess.DEVNULL,stdout=log,stderr=subprocess.STDOUT,start_new_session=True)
health=None
for attempt in range(40):
    try:
        with urllib.request.urlopen('http://127.0.0.1:5944/',timeout=1) as response:
            health={'status':response.status,'coop':response.headers.get('Cross-Origin-Opener-Policy'),'coep':response.headers.get('Cross-Origin-Embedder-Policy')}
        break
    except OSError: time.sleep(.1)
assert health and health['status']==200
server_record={
    'previous_pid':old_server_pid,'pid':current_server.pid,
    'url':'http://127.0.0.1:5944/',
    'directory':str(SE/'runtime/build'),
    'frozen_request_log':'evidence/v08/squoosh-iteration-11/server.log',
    'ongoing_request_log':'evidence/v08/squoosh-iteration-11/runtime/server-live.log',
    'health':health,
    'reason':'Keep subsequent independent review requests out of the frozen evidence log.'
}
(SE/'server-handoff.json').write_text(json.dumps(server_record,indent=2)+'\n')
print('SERVER_HANDOFF',json.dumps(server_record))
print('SOURCE_OVERLAYS',[str(p.relative_to(I11/'source')) for p in (I11/'source').rglob('*') if p.is_file()])
print('DIAGRAM_PATCH_BYTES',(R3/'source.patch').stat().st_size)
