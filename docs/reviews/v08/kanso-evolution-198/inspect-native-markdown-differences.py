#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,zipfile,difflib
R=Path("/home/nvidia/ping/productive-ui");E=R/"evidence/v08/kanso-evolution-198"
O=E/"native-markdown-reconnect-differences";O.mkdir(exist_ok=False)
before=E/"candidate-1b-native/016-second-cold-complete-full.zip";after=E/"candidate-1d-reconnect-cold/004-native-online-complete.zip"
records=[]
with zipfile.ZipFile(before)as a,zipfile.ZipFile(after)as b:
 for name in a.namelist():
  if not name.startswith("notes/")or not name.endswith(".md"):continue
  raw_before=a.read(name);raw_after=b.read(name)
  if raw_before==raw_after:
   records.append({"path":name,"completeBytesExact":True,"bytes":len(raw_before)});continue
  folder=O/str(len(records)+1);folder.mkdir()
  (folder/"before.md").write_bytes(raw_before);(folder/"after.md").write_bytes(raw_after)
  changes="".join(difflib.unified_diff(raw_before.decode().splitlines(True),raw_after.decode().splitlines(True),fromfile="before/"+name,tofile="after/"+name))
  (folder/"exact.patch").write_text(changes)
  records.append({"path":name,"completeBytesExact":False,"beforeBytes":len(raw_before),"afterBytes":len(raw_after),"before":str((folder/"before.md").relative_to(R)),"after":str((folder/"after.md").relative_to(R)),"exactPatch":str((folder/"exact.patch").relative_to(R)),"fullLineDifferences":changes})
result={"at":datetime.now(timezone.utc).isoformat(),"before":str(before.relative_to(R)),"after":str(after.relative_to(R)),"complete":True,"records":records}
(O/"verification.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps(result,ensure_ascii=False))
