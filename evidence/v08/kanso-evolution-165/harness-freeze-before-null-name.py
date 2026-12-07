from pathlib import Path
import json, re, difflib, math, datetime
ROOT=Path('/home/nvidia/ping/productive-ui')
OWN=ROOT/'.artifacts/kanso-evolution-165'
EVID=ROOT/'evidence/v08/kanso-evolution-165'
DOC=ROOT/'docs/reviews/v08/kanso-evolution-165'
DOC.mkdir(parents=True,exist_ok=True)
def save(path,data):path.write_text(json.dumps(data,ensure_ascii=False,indent=2))
files=['src/App.tsx','src/lib/captureDraft.ts','src/lib/offlineWorkspace.ts','src/styles.css','src/components/NotebookSelect.tsx','src/components/CourseExportDialog.tsx']
changes=[];product=[];unblock=[]
for rel in files:
 pre=EVID/'source-preimages'/rel;post=OWN/'source'/rel;out=EVID/'source-postimages'/rel
 out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(post.read_bytes())
 a=pre.read_text();b=post.read_text();diff=''.join(difflib.unified_diff(a.splitlines(keepends=True),b.splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
 (unblock if rel.endswith('CourseExportDialog.tsx') else product).append(diff)
 actual=Path('/home/nvidia/ping/kanso')/rel
 changes.append({'path':rel,'preimage':str(pre.relative_to(ROOT)),'postimage':str(out.relative_to(ROOT)),'preimage_bytes':pre.stat().st_size,'postimage_bytes':post.stat().st_size,'preimage_lines':len(a.splitlines()),'postimage_lines':len(b.splitlines()),'actual_current_matches_preimage':actual.read_bytes()==pre.read_bytes(),'category':'independent-build-unblock' if rel.endswith('CourseExportDialog.tsx') else 'product-fix'})
(DOC/'implementation.patch').write_text(''.join(product));(DOC/'build-unblock.patch').write_text(''.join(unblock));(DOC/'complete.patch').write_text(''.join(product+unblock))
source=[]
for p in sorted((OWN/'source').rglob('*')):
 rel=str(p.relative_to(OWN/'source'))
 if p.is_symlink():source.append({'path':rel,'symlink':str(p.readlink())})
 elif p.is_file():source.append({'path':rel,'bytes':p.stat().st_size})
save(DOC/'source-manifest.json',{'frozen_at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source_root':str(OWN/'source'),'base_build':str(ROOT/'.artifacts/release-integration-158/dist-integrated-final'),'changed_files':changes,'source_files_and_dependency_links':source,'integration':'Apply implementation.patch against retained preimages. Review build-unblock.patch separately against current actual CourseExportDialog.tsx. Actual application was read only during this task.'})
build=OWN/'dist-final';paths={str(p.relative_to(build)):p for p in build.rglob('*') if p.is_file()}
by_name={}
for rel in paths:by_name.setdefault(Path(rel).name,[]).append(rel)
graph=[]
pattern=re.compile(r"""["']([^"'\n]+?\.(?:js|mjs|css|woff2?|ttf|otf|svg|png|jpe?g|webp|gif|wasm)(?:\?[^"'\n]*)?)["']""")
url_pattern=re.compile(r"""url\(\s*["']?([^\s)"']+)""")
for rel,p in sorted(paths.items()):
 refs=set();raw=[]
 if p.suffix in ('.js','.mjs','.css','.html'):
  text=p.read_text(errors='replace')
  raw=pattern.findall(text)+url_pattern.findall(text)
  for value in raw:
   value=value.split('?')[0].split('#')[0]
   if value.startswith(('data:','http:','https:','//')):continue
   candidates=[value.lstrip('/'),str((Path(rel).parent/value))]
   if value.startswith('./'):candidates.append(str(Path(rel).parent/value[2:]))
   found=[v for v in candidates if v in paths]
   if not found and '/' not in value:found=by_name.get(value,[])
   refs.update(found)
 graph.append({'path':rel,'bytes':p.stat().st_size,'local_asset_references':sorted(refs)})
sw=(build/'sw.js').read_text();match=re.search(r'^self\.KANSO_OFFLINE_SHELL = (.*?);\n',sw)
shell=json.loads(match.group(1)) if match else None
save(DOC/'build-manifest.json',{'build_root':str(build),'files':len(paths),'total_bytes':sum(p.stat().st_size for p in paths.values()),'dependency_method':'Compiled quoted asset paths and CSS url() references resolved to actual frozen build files; includes the generated service-worker shell list. No checksum or fingerprint calculation.','offline_shell':shell,'missing_offline_shell_files':[x for x in (shell or {}).get('assets',[]) if x.lstrip('/') not in paths],'assets':graph})
audit_rows=[]
for p in sorted(EVID.glob('final-*-audit.json')):
 x=json.loads(p.read_text());factor=2 if x.get('active') else 1;missing=[];font=[];line=[]
 for e in x.get('elements',[]):
  if e.get('baseFont') is None or e.get('selector') is None:missing.append(e);continue
  actual=float(e['font'].removesuffix('px'));expected=e['baseFont']*factor
  if abs(actual-expected)>0.03:font.append({'element':e,'expected':expected,'actual':actual})
  baseline=e.get('baseLine','')
  if re.fullmatch(r'\d+(?:\.\d+)?px',baseline):
   actual_line=e.get('lineHeight','')
   if not re.fullmatch(r'\d+(?:\.\d+)?px',actual_line) or abs(float(actual_line[:-2])-float(baseline[:-2])*factor)>0.03:
    line.append({'element':e,'expected':float(baseline[:-2])*factor})
 audit_rows.append({'file':p.name,'factor':factor,'rootFont':x.get('rootFont'),'zoom':x.get('zoom'),'viewport':x.get('viewport'),'document':x.get('document'),'rendered_descendants':len(x.get('elements',[])),'missing_baseline':missing,'font_mismatches':font,'finite_line_height_mismatches':line})
baseline=json.loads((EVID/'baseline-head-short-quick-audit.json').read_text())
old_control=next(e for e in baseline['elements'] if e.get('name','').startswith('快速記錄筆記本'))
controls=[]
for p in sorted(EVID.glob('final-capture-*-controls.json')):
 x=json.loads(p.read_text());controls.append({'file':p.name,**x})
native_cycles=json.loads((EVID/'final-native-capture-cycles.json').read_text())
first_before=(EVID/'baseline-first-contact-1440.jpg').read_bytes();first_after=(EVID/'final-first-contact-1440.jpg').read_bytes()
benchmark={'first_contact':{'baseline':'baseline-first-contact-1440.jpg','final':'final-first-contact-1440.jpg','raw_file_bytes_equal':first_before==first_after,'bytes_before':len(first_before),'bytes_after':len(first_after)},'before_390x480_2x_destination':old_control,'final_capture_controls':controls,'typography_audits':audit_rows,'typography_totals':{'audits':len(audit_rows),'rendered_descendants':sum(x['rendered_descendants'] for x in audit_rows),'missing_baseline':sum(len(x['missing_baseline']) for x in audit_rows),'font_mismatches':sum(len(x['font_mismatches']) for x in audit_rows),'finite_line_height_mismatches':sum(len(x['finite_line_height_mismatches']) for x in audit_rows),'all_root16_zoom1':all(x['rootFont']=='16px' and x['zoom']=='1' for x in audit_rows)},'native_capture_cycles':[{'viewport':x['viewport'],'factor':x['factor'],'full_draft_chars':len(x['input_full']),'destination_before':x['destination_before'],'destination_after':x['destination_after'],'destination_id':x['destination_id'],'full_reopened_equal':x['reopened_full']==x['input_full'],'saved_title_equal':x['saved']['title']==x['expected_title'],'saved_body_equal':x['saved']['text']==x['expected_body'],'reloaded_title_equal':x['reloaded']['title']==x['expected_title'],'reloaded_body_equal':x['reloaded']['text']==x['expected_body']} for x in native_cycles]}
save(EVID/'benchmark.json',benchmark)
print(json.dumps({'changes':changes,'build_files':len(paths),'build_bytes':sum(p.stat().st_size for p in paths.values()),'typography':benchmark['typography_totals'],'first_contact':benchmark['first_contact'],'before_width':old_control['rect']['width'],'final_short_controls':[{k:x[k] for k in ('file','notebook_rect','textarea','save')} for x in controls if '480' in x['file']]},ensure_ascii=False,indent=2))
