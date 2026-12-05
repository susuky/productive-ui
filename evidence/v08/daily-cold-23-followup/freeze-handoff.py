import difflib
changes={
"atlas":["apps/web/src/App.tsx","apps/web/src/components/ProactiveOverview.tsx","apps/web/src/components/SetLogger.css","apps/web/src/components/TodayOverview.tsx","apps/web/src/components/TodayOverview.css","apps/web/src/styles/shell.css"],
"kanso":["src/components/BlockEditor.tsx","src/components/KnowledgeDesk.tsx","src/components/active-workspace.css","src/components/knowledge-desk.css","src/components/workspace-tree.css","src/workspace-modern.css","src/workspace-polish.css"]}
freeze={"time":time.time(),"taskId":"6e979b27cfd145da9afcf462ac4650bf","workerProcessId":"324acebaedb1410ab9a9bb4a05d393e1","products":{},"originalIndependentScoresUnchanged":{"atlas":92,"kanso":91},"builderRescore":None}
for product,files in changes.items():
 base,src,actual=(ATLAS_BASE,ATLAS_SRC,ATLAS_ACTUAL) if product=="atlas" else (KANSO_BASE,KANSO_SRC,KANSO_ACTUAL)
 patch="";items=[]
 for rel in files:
  left=(base/rel).read_text();right=(src/rel).read_text();assert left!=right
  patch+="".join(difflib.unified_diff(left.splitlines(True),right.splitlines(True),fromfile="a/"+rel,tofile="b/"+rel,n=3))
  for part,tree in [("baseline",base),("candidate",src)]:
   dest=E/part/product/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(tree/rel,dest)
  items.append({"path":rel,"currentActualMatchesBaseline":(actual/rel).read_bytes()==(base/rel).read_bytes()})
 patch_path=E/"patches"/(product+".patch");patch_path.parent.mkdir(exist_ok=True);patch_path.write_text(patch)
 check=run(["git","apply","--check",str(patch_path)],cwd=actual)
 freeze["products"][product]={"source":str(src),"baseline":str(base),"actualReadOnly":str(actual),"patch":str(patch_path),"files":items,"readOnlyApplyCheck":check,"frontend":"/tmp/atlas-v08/dist-iteration24-candidate-final" if product=="atlas" else "/tmp/kanso-v08/dist-iteration23-candidate-frozen"}
(E/"freeze.json").write_text(json.dumps(freeze,ensure_ascii=False,indent=2)+"\n")
(E/"original-inputs.json").write_text(json.dumps(INPUT,ensure_ascii=False,indent=2)+"\n")
for product,previous,iteration,source,frontend in [
 ("atlas",23,24,ATLAS_SRC,"/tmp/atlas-v08/dist-iteration24-candidate-final"),
 ("kanso",22,23,KANSO_SRC,"/tmp/kanso-v08/dist-iteration23-candidate-frozen")]:
 folder=ROOT/f"docs/cases/products/{product}/v08/iteration-{iteration}";folder.mkdir(parents=True,exist_ok=True)
 if product=="atlas":
  fixture=f"""# Training Atlas 24 — isolated fixture
Frontend: `{frontend}`.
Backend source: `{ATLAS_BASE}`.

Choose a new private directory and an unused loopback port. From the backend source directory, run `node --experimental-transform-types scripts/local-server.ts` with:
- `HOST=127.0.0.1`
- `PORT=<unused port>`
- `LOCAL_DB=<private directory>/atlas.sqlite`
- `LOCAL_WEB_DIR={frontend}`
- `LOCAL_DEV_AUTH_ENABLED=true`
- `DEV_AUTH_SECRET=<private fixture value>`
- `CODEX_ENABLED=false`

Run `/home/nvidia/ping/productive-ui/docs/cases/products/atlas/v08/iteration-15/fresh-fixture.py` with `/home/nvidia/miniforge3/bin/python`, passing a new private account-output directory and setting `ATLAS_TEST_URL=http://127.0.0.1:<port>`. It creates synthetic records and private setup.json. Sign in through the visible account/password form. Use a new browser context for readback. Keep credentials and browser state private. Stop only your own fixture/browser processes and drain output.
"""
 else:
  fixture=f"""# Kanso 23 — isolated fixture
Frontend: `{frontend}`.
Source: `{source}`.

Choose a new private directory and two unused loopback ports. Run `/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-13/fixture.mjs` with Node and:
- `KANSO_V08_DIST={frontend}`
- `KANSO_V08_DATA=<private directory>/kanso`
- `KANSO_V08_PORT=<unused app port>`
- `KANSO_V08_PREVIEW=<unused preview port>`
- `KANSO_V12_CANVAS=/home/nvidia/ping/productive-ui/docs/cases/products/kanso/v08/iteration-15/fixture-canvas.json`

The fixture creates a synthetic workspace. Author records through the visible UI. Preserve native downloads and reopen them through the existing file chooser. Use a fresh browser context for readback. Stop only your own fixture/preview/browser processes and drain output.
"""
 (folder/"fixture-setup.md").write_text(fixture)
print({"frozen":[{"product":p,"patch":v["patch"],"files":len(v["files"]),"actualAllMatch":all(x["currentActualMatchesBaseline"] for x in v["files"]),"applyCheckExit":v["readOnlyApplyCheck"]["exit"],"frontend":v["frontend"]} for p,v in freeze["products"].items()]})
