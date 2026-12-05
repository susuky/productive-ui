ATLAS_ACTUAL=Path("/home/nvidia/ping/training-atlas");KANSO_ACTUAL=Path("/home/nvidia/ping/kanso")
ATLAS_BASE=Path("/tmp/atlas-v08/daily-cold-23-followup-baseline");ATLAS_SRC=Path("/tmp/atlas-v08/daily-cold-23-followup-source")
KANSO_BASE=Path("/tmp/kanso-v08/daily-cold-23-followup-baseline");KANSO_SRC=Path("/tmp/kanso-v08/daily-cold-23-followup-source")
def copy_source(actual,baseline,candidate,name):
 raw=subprocess.check_output(["git","ls-files","-c","-o","--exclude-standard","-z"],cwd=actual).decode().split("\0")
 paths=sorted(set(p for p in raw if p and not any(x in Path(p).parts for x in [".artifacts","artifacts","test-results","playwright-report","node_modules",".git","dist","data","backups"]) and not Path(p).name.startswith(".env") and not p.endswith(".tsbuildinfo")))
 assert not baseline.exists() and not candidate.exists()
 for target in [baseline,candidate]:
  target.mkdir(parents=True)
  for rel in paths:
   src=actual/rel
   if src.is_file():
    dest=target/rel;dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dest)
  (target/"node_modules").symlink_to(actual/"node_modules",target_is_directory=True)
 (E/(name+"-source-file-list.json")).write_text(json.dumps({"actual":str(actual),"baseline":str(baseline),"candidate":str(candidate),"copied":paths},ensure_ascii=False,indent=2)+"\n")
 return len(paths)
print("COPIED",{"atlas":copy_source(ATLAS_ACTUAL,ATLAS_BASE,ATLAS_SRC,"atlas"),"kanso":copy_source(KANSO_ACTUAL,KANSO_BASE,KANSO_SRC,"kanso")})
def readsrc(root,rel,start=1,end=None):
 lines=(root/rel).read_text().splitlines();print("\n".join(f"{i+1}: {s}" for i,s in enumerate(lines) if i+1>=start and (end is None or i+1<=end)))
print("ATLAS_FIND",run(["rg","-n","setExpanded|collapsed|autoCollapse|已記錄|Failed to fetch|first|onboard|loading|session.title","apps/web/src/components/SetLogger.tsx","apps/web/src/components/TodayOverview.tsx","apps/web/src/pages/Overview.tsx","apps/web/src/App.tsx"],ATLAS_SRC)["stdout"][:18000])
print("KANSO_FIND",run(["rg","-n","title|focus|short|selectAll|Mod-a|Control|featured|explor","src/components/NoteSurface.tsx","src/components/BlockEditor.tsx","src/components/KnowledgeDesk.tsx","src/components/active-workspace.css","src/components/knowledge-desk.css"],KANSO_SRC)["stdout"][:18000])
