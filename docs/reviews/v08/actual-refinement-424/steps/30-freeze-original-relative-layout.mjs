const src=path.join(own,'after/candidate/source');
const baseline=path.join(root,'evidence/v08/actual-refinement-415/candidate-source.zip');
const build=path.join(own,'after/candidate/dist');
fs.renameSync(path.join(evidence,'candidate-source.zip'),path.join(evidence,'failed-freeze-source-attempt.zip'));
const py=[
'import os,sys,json,zipfile,difflib',
'baseline,src,build,out=sys.argv[1:]',
'changed=[]; patch=[]; files=0',
'with zipfile.ZipFile(baseline) as original, zipfile.ZipFile(os.path.join(out,"candidate-source.zip"),"w",zipfile.ZIP_DEFLATED,compresslevel=6) as frozen:',
' for entry in original.infolist():',
'  if entry.is_dir(): continue',
'  relative=entry.filename; file=os.path.join(src,relative)',
'  before=original.read(entry.filename); after=open(file,"rb").read(); frozen.writestr(entry.filename,after); files+=1',
'  if before!=after:',
'   changed.append(relative); patch.extend(difflib.unified_diff(before.decode().splitlines(True),after.decode().splitlines(True),fromfile="a/"+relative,tofile="b/"+relative))',
'expected={"src/App.tsx","src/daily-reading.css","src/writer-controls.css","src/components/VersionContent.tsx"}',
'assert set(changed)==expected,changed',
'open(os.path.join(out,"targeted-refinement.patch"),"w").writelines(patch)',
'build_files=0',
'with zipfile.ZipFile(os.path.join(out,"candidate-build.zip"),"w",zipfile.ZIP_DEFLATED,compresslevel=6) as frozen:',
' for directory,dirs,names in os.walk(build):',
'  dirs.sort()',
'  for name in sorted(names):',
'   file=os.path.join(directory,name); frozen.write(file,os.path.relpath(file,build)); build_files+=1',
'print(json.dumps({"source_files":files,"changed":changed,"build_files":build_files,"source_zip_bytes":os.path.getsize(os.path.join(out,"candidate-source.zip")),"build_zip_bytes":os.path.getsize(os.path.join(out,"candidate-build.zip"))}))',
].join('\n');
const frozen=JSON.parse(execFileSync('python3',['-c',py,baseline,src,build,evidence],{encoding:'utf8',maxBuffer:1000000,timeout:120000}));
fs.copyFileSync(path.join(root,'evidence/v08/kanso-cold-420/downloads/receiver-final-native-workspace.zip'),path.join(evidence,'input-native-workspace.zip'));
const launcher=fs.readFileSync(path.join(root,'docs/reviews/v08/actual-refinement-415/review-runtime.mjs'),'utf8');
fs.writeFileSync(path.join(docs,'review-runtime.mjs'),launcher);
fs.writeFileSync(path.join(evidence,'connection-interruption.json'),JSON.stringify({operation:'read_process on the existing controller',outcome:'Three consecutive MCP connection timeouts; no execution repeated. job_get and read_process resumed the same durable process and cursor successfully.',lastReadCursorBeforeRecovery:199319},null,2));
state.frozen=frozen;
return {frozen,launcher,disk:execFileSync('df',['-P','/'],{encoding:'utf8'})};
