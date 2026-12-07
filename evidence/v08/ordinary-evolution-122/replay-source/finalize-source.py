from pathlib import Path
import json,difflib,subprocess,datetime
R=Path.cwd();D=R/'docs/reviews/v08/ordinary-evolution-122';E=R/'evidence/v08/ordinary-evolution-122';W=R/'.artifacts/ordinary-evolution-122'
rows=json.loads((E/'source-manifest.initial.json').read_text());manifest=[];patch=[]
for row in rows:
 source=R/row['source'];before=R/row['preimage'];successor=R/row['successor']
 assert source.read_bytes()==before.read_bytes(),row['source']
 after=E/'source-after'/row['successor'];after.parent.mkdir(parents=True,exist_ok=True);after.write_bytes(successor.read_bytes())
 changed=before.read_bytes()!=successor.read_bytes()
 if changed:patch.extend(difflib.unified_diff(before.read_text().splitlines(True),successor.read_text().splitlines(True),fromfile='a/'+row['successor'],tofile='b/'+row['successor']))
 product='stillwork' if '/stillwork/' in row['successor'] else 'bookshop' if '/plain-brief-bookshop/' in row['successor'] else 'photography'
 canonical=('docs/demo/' if product=='stillwork' else 'docs/studies/plain-brief-photography/' if product=='photography' else 'docs/studies/plain-brief-bookshop/refinement-9/')+successor.name
 manifest.append(dict(row,product=product,changed=changed,bytes=successor.stat().st_size,afterSnapshot=str(after.relative_to(R)),oldSourceUnchanged=True,integrationTarget=canonical))
(D/'source.patch').write_text(''.join(patch))
(D/'source-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
canonical=json.loads((E/'canonical-context.json').read_text())
for row in canonical['records']:assert (R/row['path']).read_bytes()==Path(row['snapshot']).read_bytes(),row['path']
syntax=[]
for row in manifest:
 if row['successor'].endswith('.js'):
  p=subprocess.run(['node','--check',row['successor']],capture_output=True,text=True)
  syntax.append(dict(path=row['successor'],exitCode=p.returncode,stdout=p.stdout,stderr=p.stderr));assert p.returncode==0,row['successor']
p=subprocess.run(['node','--check',str(W/'replay-proof.cjs')],capture_output=True,text=True);syntax.append(dict(path=str((W/'replay-proof.cjs').relative_to(R)),exitCode=p.returncode,stdout=p.stdout,stderr=p.stderr));assert p.returncode==0
(E/'final-syntax-checks.json').write_text(json.dumps(syntax,indent=2)+'\n')
print(json.dumps(dict(sourceFiles=len(manifest),changedFiles=sum(r['changed'] for r in manifest),sourceBytes=sum(r['bytes'] for r in manifest),oldSourcesUnchanged=True,canonicalContextUnchanged=True,syntaxChecks=len(syntax)),indent=2))
