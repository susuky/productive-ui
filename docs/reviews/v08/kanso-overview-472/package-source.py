"""Package only the changed Kanso472 source owners; compare every complete source file."""
from pathlib import Path
import json, sys, zipfile, difflib
source,baseline,output=map(Path,sys.argv[1:4])
def files(root):
    return sorted(str(p.relative_to(root)) for p in root.rglob("*") if p.is_file() and not any(x in {"node_modules",".git","dist"} for x in p.relative_to(root).parts))
names=files(source);old=files(baseline)
if names!=old: raise RuntimeError("Source file names differ")
changed=[p for p in names if (source/p).read_bytes()!=(baseline/p).read_bytes()]
expected=["src/App.tsx","src/components/workspace-directory.css","src/lib/i18n-catalog.json","src/writing-desk.css"]
if changed!=expected: raise RuntimeError("Unexpected changed owners: "+str(changed))
rows=[];patch=[]
with zipfile.ZipFile(output/"source-overlay.zip","w",zipfile.ZIP_DEFLATED) as archive:
    for name in changed:
        data=(source/name).read_bytes();target=output/"public-source"/name
        target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
        archive.writestr(name,data)
        rows.append({"path":name,"beforeBytes":(baseline/name).stat().st_size,"afterBytes":len(data)})
        patch.extend(difflib.unified_diff((baseline/name).read_text().splitlines(keepends=True),data.decode().splitlines(keepends=True),fromfile="before/"+name,tofile="after/"+name))
result={"baseline":"kanso-finish-466","candidate":"kanso-overview-472/a","files":len(names),"unchanged":len(names)-len(changed),"changed":rows,"comparison":"Complete file bytes compared directly"}
(output/"SOURCE-MAP.json").write_text(json.dumps(result,indent=2)+"\n")
(output/"SOURCE-DELTA.patch").write_text("".join(patch))
print(json.dumps(result))
