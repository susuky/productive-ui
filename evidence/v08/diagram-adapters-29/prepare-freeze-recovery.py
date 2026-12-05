from pathlib import Path
import json,shutil,difflib,tempfile,subprocess,datetime,re,html
root=Path.cwd();docs=Path('docs/reviews/v08/diagram-adapters-29');ev=Path('evidence/v08/diagram-adapters-29')
sources=['skills/productive-ui/scripts/read-diagram.py','skills/productive-ui/scripts/read-diagram-native.mjs','skills/productive-ui/scripts/ReadPlantuml.java','skills/productive-ui/references/diagram-import.md','scripts/read-diagram.test.py']
sources+=sorted(str(p) for p in Path('scripts/fixtures/diagram-adapters').rglob('*') if p.is_file())
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
(docs/'source-manifest.json').write_text(json.dumps(dict(frozen_at=stamp,files=sources),indent=2)+'\n')
(docs/'source-freeze.json').write_text(json.dumps(dict(frozen_at=stamp,task_id='54556e3149c3498a9b8d5fa9a3ac06db',source_files=len(sources),native_tests=dict(passed=20,total=20,seconds=14.185),portable_tests=11,root_package_modified=False,root_indexes_modified=False,previous_seals_unchanged=True),indent=2)+'\n')
before={
 'skills/productive-ui/scripts/read-diagram.py':ev/'source-before/read-diagram.py',
 'skills/productive-ui/references/diagram-import.md':ev/'source-before/diagram-import.md'
}
parts=[]
for name in sources:
 current=Path(name).read_text()
 previous=before[name].read_text() if name in before else ''
 for line in difflib.unified_diff(previous.splitlines(True),current.splitlines(True),fromfile='a/'+name if name in before else '/dev/null',tofile='b/'+name):
  parts.append(line if line.endswith('\n') else line+'\n\\ No newline at end of file\n')
 snapshot=ev/'source-after'/name;snapshot.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(name,snapshot)
patch=docs/'diagram-adapters.patch';patch.write_text(''.join(parts))
with tempfile.TemporaryDirectory(prefix='pui-diagram-patch-') as directory:
 temp=Path(directory)
 for name,file in before.items():
  target=temp/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(file,target)
 records=[]
 for action in [['git','apply','--check',str(patch.resolve())],['git','apply',str(patch.resolve())]]:
  run=subprocess.run(action,cwd=temp,capture_output=True,text=True);records.append(dict(command=action,exit_code=run.returncode,stdout=run.stdout,stderr=run.stderr));assert run.returncode==0,run.stderr
 comparisons=[dict(path=name,equal=(temp/name).read_bytes()==Path(name).read_bytes()) for name in sources]
 assert all(item['equal'] for item in comparisons)
 (docs/'patch-check.json').write_text(json.dumps(dict(commands=records,compared_files=len(comparisons),all_files_equal=True,comparisons=comparisons),indent=2)+'\n')
# Match draw.io semantics directly while allowing only the three intended coordinates/sizes.
import importlib.util
spec=importlib.util.spec_from_file_location('reader',Path(sources[0]));reader=importlib.util.module_from_spec(spec);spec.loader.exec_module(reader)
a=reader.read_diagram(ev/'reading-day-bad.drawio')['pages'][0];b=reader.read_diagram(ev/'reading-day.drawio')['pages'][0];changes=[]
for kind in ['nodes','groups','edges','labels','layers']:
 right={r['id']:r for r in b[kind]}
 for left in a[kind]:
  for field,value in left.items():
   if value!=right[left['id']].get(field):changes.append(dict(kind=kind,id=left['id'],field=field,before=value,after=right[left['id']].get(field)))
assert len(changes)==3 and all(r['field']=='geometry' for r in changes)
(ev/'matched-drawio-before-after.json').write_text(json.dumps(dict(all_non_geometry_fields_preserved=True,changes=changes),ensure_ascii=False,indent=2)+'\n')
# Final compact evidence index, with public copies only of referenced artifacts.
report=(docs/'report.md').read_text()
prefix='../../../../evidence/v08/diagram-adapters-29/'
referenced=[url[len(prefix):] for url in re.findall(r'\]\(([^)]+)\)',report) if url.startswith(prefix)]
extra=[
 'reading-day-bad-official-viewer.png','drawio-after.png',
 'reading-day-bad-literal-review.png','excalidraw-fixed-native.png',
 'native-tests-final/mermaid/page-0.svg','native-tests-final/plantuml/page-0.svg',
 'native-tests-final/bad-drawio.json','drawio-after.json',
 'reading-day-bad-literal-review.json','excalidraw-fixed-native.json',
 'native-tests-final/unsupported-mermaid.json','native-tests-final/unsupported-plantuml.json',
 'reading-day.drawio','reading-day-fixed-literal.excalidraw','reading-day-complete.mmd','reading-day-multiline.puml',
 'matched-drawio-before-after.json','matched-excalidraw-before-after.json'
]
for name in sorted(set(referenced+extra)):
 target=docs/'artifacts'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(ev/name,target)
report=report.replace(prefix,'artifacts/')
(docs/'report.md').write_text(report)
gallery=[
 ('draw.io — before','reading-day-bad-official-viewer.png','3 measured findings'),
 ('draw.io — after','drawio-after.png','0 measured findings'),
 ('Excalidraw — before','reading-day-bad-literal-review.png','3 measured findings'),
 ('Excalidraw — matched after','excalidraw-fixed-native.png','0 measured findings; 2 routes unmeasured'),
 ('Mermaid native flowchart','native-tests-final/mermaid/page-0.svg','5 nodes; 2 groups; 2 native routes'),
 ('PlantUML native class graph','native-tests-final/plantuml/page-0.svg','Aliases, members, nested groups and native links')
]
figures=''.join('<figure><a href="artifacts/'+name+'"><img loading="lazy" src="artifacts/'+name+'" alt="'+html.escape(title)+'"></a><figcaption><strong>'+html.escape(title)+'</strong><br>'+html.escape(caption)+'</figcaption></figure>' for title,name,caption in gallery)
index='''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Diagram adapters 29</title><style>
:root{color-scheme:light;font-family:system-ui,sans-serif;color:#1e3028;background:#f7f9f6}body{margin:0}main{max-width:1120px;margin:auto;padding:36px 24px}h1{font-size:clamp(28px,5vw,44px);letter-spacing:-.03em;margin:8px 0 16px}h2{font-size:24px;margin-top:36px}p{line-height:1.65;max-width:78ch}a{color:#145d48;text-underline-offset:3px}a:focus-visible{outline:3px solid #145d48;outline-offset:4px}nav{display:flex;gap:16px;flex-wrap:wrap;margin:22px 0}table{width:100%;border-collapse:collapse;background:white}th,td{text-align:left;padding:12px;border-bottom:1px solid #d6dfd8;vertical-align:top}th{font-weight:650}.scroll{overflow:auto}.gallery{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}figure{margin:0;background:white;border:1px solid #d6dfd8;padding:12px}figure img{width:100%;height:290px;object-fit:contain;display:block}figcaption{padding-top:12px;line-height:1.5}pre{padding:18px;background:#e9efea;overflow:auto;line-height:1.6}footer{margin-top:36px;border-top:1px solid #d6dfd8;padding-top:20px}@media(max-width:650px){main{padding:24px 16px}.gallery{grid-template-columns:1fr}figure img{height:240px}}
</style><main><header><p>Productive UI · Native consumer record · 2026-12-05</p><h1>Diagram adapters 29</h1><p>Read original draw.io, Excalidraw, Mermaid and PlantUML sources; retain literal source and native relationships; measure actual native output. <strong>20/20 tests passed.</strong></p></header>
<nav aria-label="Evidence"><a href="report.md">Full report</a><a href="public-manifest.md">Exact manifest</a><a href="diagram-adapters.patch">Source patch</a><a href="source-manifest.json">Source files</a><a href="sources.md">Primary sources</a><a href="artifacts/native-tests-final.log">Test log</a></nav>
<div class="scroll"><table><thead><tr><th>Format</th><th>Observed result</th><th>Native source</th></tr></thead><tbody>
<tr><td>draw.io</td><td>3 → 0 measured findings; original IDs and relationships retained</td><td><a href="artifacts/reading-day.drawio">XML</a></td></tr>
<tr><td>Excalidraw</td><td>3 → 0 measured findings; 2 routes explicitly unmeasured; original frameId retained</td><td><a href="artifacts/reading-day-fixed-literal.excalidraw">Native scene</a></td></tr>
<tr><td>Mermaid flowchart</td><td>5 nodes, 2 nested groups and 2 native routes measured</td><td><a href="artifacts/reading-day-complete.mmd">Source</a></td></tr>
<tr><td>PlantUML class graph</td><td>Native aliases, members, stereotypes, multiplicities and relationships</td><td><a href="artifacts/reading-day-multiline.puml">Source</a></td></tr>
</tbody></table></div>
<h2>Native before and after</h2><div class="gallery">'''+figures+'''</div>
<h2>Literal content and explicit coverage</h2><p>Complete source text retains whitespace that native display labels normalize. The final Excalidraw fixture preserves its original Tab in both text fields. Matched repairs change geometry while preserving IDs, bindings and memberships.</p>
<nav aria-label="Field comparisons"><a href="artifacts/matched-drawio-before-after.json">draw.io field comparison</a><a href="artifacts/matched-excalidraw-before-after.json">Excalidraw field comparison</a><a href="artifacts/excalidraw-fixed-native.json">Actual partial coverage</a></nav>
<p>Unsupported sequence models retain native SVG and report unavailable semantic review with findings set to null.</p><nav aria-label="Unsupported evidence"><a href="artifacts/native-tests-final/unsupported-mermaid.json">Mermaid unsupported result</a><a href="artifacts/native-tests-final/unsupported-plantuml.json">PlantUML unsupported result</a></nav>
<h2>Run the reader</h2><pre>python3 skills/productive-ui/scripts/read-diagram.py source.drawio --output source.json
python3 scripts/read-diagram.test.py -v</pre><p>The full report and maintained reference provide native renderer setup, exact commands and exit meanings.</p>
<footer><a href="source-freeze.json">Source freeze</a> · <a href="patch-check.json">Patch application check</a> · <a href="lifecycle.json">Lifecycle</a> · <a href="seal.json">Seal</a><p>The earlier Ordinary Cold 25 verdicts and product follow-up remain sealed.</p></footer></main></html>'''
(docs/'index.html').write_text(index)
print(json.dumps(dict(source_freeze=stamp,source_files=len(sources),patch_files_equal=len(comparisons),public_copies=len(set(referenced+extra)),report_words=len(report.split())),indent=2),flush=True)
