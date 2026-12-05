from pathlib import Path
import json,datetime,os,urllib.request,html,re,subprocess
d=Path('docs/reviews/v08/diagram-adapters-29');e=Path('evidence/v08/diagram-adapters-29')
# Retain the patch packaging failure alongside the successful isolated application.
report=(d/'report.md').read_text()
row='| First patch packaging | A native SVG without a final newline joined the next diff header to its data line | Retained the failed patch; added standard no-newline markers. The corrected patch applied with 22/22 exact output files. |\n'
report=report.replace('| First reference-writing request |',row+'| First reference-writing request |')
(d/'report.md').write_text(report)
# All report/index links should now be concrete and public inside this review directory.
for name in ['public-manifest.json','public-manifest.md','seal.json']:
 (d/name).write_text('')
source=json.loads((d/'source-manifest.json').read_text())['files']
code_snapshot_comparison=[dict(path=p,equal=Path(p).read_bytes()==(e/'source-after'/p).read_bytes()) for p in source]
assert all(v['equal'] for v in code_snapshot_comparison)
(e/'final-source-snapshot-comparison.json').write_text(json.dumps(code_snapshot_comparison,indent=2)+'\n')
checks=[]
for label,cmd in [('structural-check-final',['python3','scripts/check.py']),('scoped-diff-final',['git','diff','--check','--','skills/productive-ui/scripts/read-diagram.py','skills/productive-ui/references/diagram-import.md'])]:
 run=subprocess.run(cmd,capture_output=True,text=True);(e/(label+'.log')).write_text(run.stdout+run.stderr);checks.append(dict(label=label,command=cmd,exit_code=run.returncode));assert run.returncode==0,run.stderr
(e/'final-build-checks.json').write_text(json.dumps(checks,indent=2)+'\n')
urls=[
 'http://127.0.0.1:5840/reviews/v08/diagram-adapters-29/',
 'http://127.0.0.1:5840/reviews/v08/diagram-adapters-29/artifacts/excalidraw-fixed-native.png',
 'http://127.0.0.1:5840/reviews/v08/diagram-adapters-29/artifacts/native-tests-final/unsupported-mermaid.json'
]
route=[]
for url in urls:
 with urllib.request.urlopen(url,timeout=10) as response:route.append(dict(url=url,status=response.status))
(e/'public-route-check.json').write_text(json.dumps(route,indent=2)+'\n')
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
files=sorted(set(source+[str(p) for base in [d,e] for p in base.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.suffix!='.pyc']))
manifest=dict(sealed_at=stamp,file_count=len(files),source_count=len(source),files=files,private_directories_excluded=['.artifacts/diagram-adapters-29'],unchanged_seals=['docs/reviews/v08/ordinary-cold-25','docs/reviews/v08/ordinary-cold-25-phase2','docs/reviews/v08/ordinary-cold-25-followup'])
(d/'public-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
lines=['# Exact public manifest','',f'Sealed: {stamp}',f'Public files: {len(files)}. Maintained source/test/fixture files: {len(source)}.','', 'Private dependencies, browser profiles and credentials are excluded.','']
for name in files:lines.append('- ['+name+']('+os.path.relpath(name,d)+')')
(d/'public-manifest.md').write_text('\n'.join(lines)+'\n')
seal=dict(sealed_at=stamp,source_frozen_at=json.loads((d/'source-freeze.json').read_text())['frozen_at'],manifest='docs/reviews/v08/diagram-adapters-29/public-manifest.json',public_files=len(files),maintained_files=len(source),tests=dict(native_passed=20,native_total=20,portable=11),patch_compared_files=22,source_snapshot_files_equal=True,original_seals_unchanged=True,public_routes=route,owned_native_processes_running=0)
(d/'seal.json').write_text(json.dumps(seal,indent=2)+'\n')
print(json.dumps(seal,indent=2),flush=True)
