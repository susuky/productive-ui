# Run only after all native acceptance phases and source freeze are complete.
import shutil
root=Ebase
assert not contexts and server is None and not owned_chromium()
assert abp.poll()==0
q=E
report={'task':'ordinary-evolution-183','status':'passed','finalNativeEvidence':str(q),'sourceManifest':str(root/'source-manifest.json'),'syntax':json.loads((root/'syntax-final.json').read_text()),'comparisons':[],'media':[]}
for file in sorted((q/'raw').glob('*-full-comparison.json')):
 value=json.loads(file.read_text());assert value['pass'];report['comparisons'].append({'path':str(file),'pass':value['pass'],'differencePaths':[d['path'] for d in value['differences']]})
for file in sorted((q/'raw').glob('*-media.json')):
 value=json.loads(file.read_text());assert value['allOriginalBytesEqual'] and value['allMetadataEqual'];report['media'].append({'path':str(file),'occurrences':len(value['media']),'originalBytesEqual':True,'metadataEqual':True})
for product in ['sw','bk']:
 before=json.loads((q/'native'/(product+'-a.json')).read_text());after=json.loads((q/'native'/(product+'-final-reexport.json')).read_text())
 (q/'raw'/(product+'-offline-save-full-deltas.json')).write_text(json.dumps(differences(before,after),ensure_ascii=False,indent=2))
report['abruptBaseline']=json.loads((root/'baseline-unhandled/cold-result.json').read_text())
report['abruptFinal']=json.loads((root/'final-abrupt/cold-result.json').read_text());assert report['abruptFinal']['pendingExact']
report['abruptFullComparison']=json.loads((root/'raw/bk-exact-abrupt-final-full-comparison.json').read_text());assert report['abruptFullComparison']['pass']
report['finalBodyLengths']={'stillwork':8128,'bookshop':7758}
report['sharedCheckResult']=json.loads(Path('evidence/v08/release-checks/integration-184/integration184-content/maintained-check-result.json').read_text())
(root/'verification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
files=subprocess.check_output(['rg','--files','--hidden','-g','Local State',str(A)],text=True).splitlines()
cleanup=[]
for filename in files:
 profile=Path(filename).parent
 assert profile.is_relative_to(A) and profile!=A and (profile/'Default').is_dir()
 size=sum(file.stat().st_size for file in profile.rglob('*') if file.is_file() and not file.is_symlink())
 cleanup.append({'profile':str(profile),'bytes':size});shutil.rmtree(profile)
(row:= {'removedFinishedProfiles':cleanup,'listening':listening(),'ownedChromium':owned_chromium(),'sharedProcess':subprocess.check_output(['ps','-p','3307356','-o','pid=,comm='],text=True).strip(),'df':subprocess.check_output(['df','-P','/'],text=True)})
(root/'cleanup.json').write_text(json.dumps(row,indent=2));log('final-cleanup',row)
assert all(not row['listening'][str(port)] for port in [24386,24387,24388,24389]) and row['listening']['19544'] and not row['ownedChromium']
log('183-ready-for-handoff',{'report':str(D/'README.md'),'verification':str(root/'verification.json'),'qualifiedEvidence':str(q)})
