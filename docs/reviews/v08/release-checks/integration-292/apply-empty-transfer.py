from pathlib import Path
import json,shutil,difflib
ROOT=Path('/home/nvidia/ping/productive-ui')
D=ROOT/'docs/reviews/v08/release-checks/integration-292'
E=ROOT/'evidence/v08/release-checks/integration-292'
W=ROOT/'.artifacts/release-integration-292'
paths=['docs/demo/demo.js','docs/demo/refinement-276.css','docs/demo/index.html','docs/demo/sw.js','scripts/verify-demo.mjs']
before={p:(ROOT/p).read_text() for p in paths}
save=E/'empty-transfer-preimages';save.mkdir()
for path,text in before.items():
 p=save/path;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(text)
js=before[paths[0]]
old="else if(scene==='editor'&&phone&&!detailOpen)host=$('.notes-list-head');"
new="else if(scene==='editor'&&phone&&!detailOpen)host=state.notes.length?$('.notes-list-head'):$('.document-start');"
assert js.count(old)==1
(ROOT/paths[0]).write_text(js.replace(old,new))
css=before[paths[1]]
css+='\n@media(max-width:760px){body.mode-after .document-start:has(>.work-transfer){gap:12px}body.mode-after .document-start:has(>.work-transfer) #empty-new-note{flex:1;min-width:0;white-space:normal;overflow-wrap:anywhere}body.mode-after .document-start>.demo-options.work-transfer{align-self:flex-start;margin-top:12px!important}}\n'
(ROOT/paths[1]).write_text(css)
index=before[paths[2]].replace('demo.js?v=276-transfer-1','demo.js?v=292-transfer').replace('refinement-276.css?v=276','refinement-276.css?v=292-transfer')
(ROOT/paths[2]).write_text(index)
sw=before[paths[3]].replace("stillwork-refinement276-final","stillwork-refinement292-transfer").replace('demo.js?v=276-final','demo.js?v=292-transfer').replace('refinement-276.css?v=276','refinement-276.css?v=292-transfer')
(ROOT/paths[3]).write_text(sw)
tests=before[paths[4]]
start=tests.index("await test('documents: empty entry, subsequent creation and native reload'")
end=tests.index('\n  await test(',start+12)
block=tests[start:end]
block=block.replace("for(const [width,height,control] of [[1440,900,'#empty-new-note'],[390,844,'#empty-new-note']]){","for(const [width,height,embed] of [[1440,900,false],[390,844,false],[320,844,false],[390,844,true],[320,844,true]]){\n      const control='#empty-new-note',caseName=width+(embed?'-embed':'');")
block=block.replace("new URL('demo/?scene=editor&mode=after',baseURL)","new URL('demo/?scene=editor&mode=after'+(embed?'&embed=1':''),baseURL)")
needle="await visible(page,'.app-shell');assert.equal(await page.locator('[data-note]').count(),0);"
replacement=needle+"\n        await visible(page,'.demo-options>summary');\n        const transfer=await page.locator('.demo-options>summary').boundingBox();\n        assert(transfer.width>=44&&transfer.height>=44,'Empty documents retain a 44px Transfer control');\n        assert(transfer.x>=0&&transfer.x+transfer.width<=width+1,'Empty documents Transfer stays within the viewport');"
assert block.count(needle)==1
block=block.replace(needle,replacement).replace("'first-document-'+width+","'first-document-'+caseName+").replace("'two-documents-'+width+","'two-documents-'+caseName+")
(ROOT/paths[4]).write_text(tests[:start]+block+tests[end:])
after=W/'empty-transfer-after';shutil.copytree(W/'empty-transfer-before',after)
for path in paths[:4]:shutil.copy2(ROOT/path,after/path)
snapshot=ROOT/'.artifacts/release-integration-275/native-checkout-1'
for path in paths:shutil.copy2(ROOT/path,snapshot/path)
patch=''.join(''.join(difflib.unified_diff(before[p].splitlines(True),(ROOT/p).read_text().splitlines(True),fromfile='a/'+p,tofile='b/'+p)) for p in paths)
(D/'empty-transfer.patch').write_text(patch)
receipt={'sourceCommit':'61b2ad1c56d48149cdd37a9af856f471b6dc2aa5','files':paths,'sourceOfFix':'ordinary-refinement-284/source/276/docs/demo, independently observed blank-profile failure','formalAppsUnchanged':True,'isolatedNativeSnapshot':str(snapshot.relative_to(ROOT))}
(E/'empty-transfer-source.json').write_text(json.dumps(receipt,indent=2)+'\n')
print(json.dumps(receipt))
