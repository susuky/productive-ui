#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,zipfile,subprocess
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198";W=R/".artifacts/kanso-evolution-198"
O=E/"final-original-native-audit";O.mkdir(exist_ok=False)
BASE=E/"fixtures/baseline-native-full.zip"
NOTE2="6a36744b-a7d2-44b8-8cf2-874217c3d207";NOTE4="75ab2493-8dd4-4952-8ef5-4cd7598787ac"
def read(path):
 with zipfile.ZipFile(path)as z:return json.loads(z.read("workspace.json")),{item.filename:z.read(item.filename)for item in z.infolist()}
def difference(a,b,path="$",rows=None):
 if rows is None:rows=[]
 if a==b:return rows
 if isinstance(a,dict)and isinstance(b,dict):
  for key in dict.fromkeys([*a,*b]):
   if key not in a or key not in b:rows.append({"path":path+"."+key,"before":a.get(key,{"absent":True}),"after":b.get(key,{"absent":True})})
   else:difference(a[key],b[key],path+"."+key,rows)
 elif isinstance(a,list)and isinstance(b,list):
  if len(a)!=len(b):rows.append({"path":path+".length","before":len(a),"after":len(b)})
  for i in range(max(len(a),len(b))):
   if i>=len(a)or i>=len(b):rows.append({"path":path+"["+str(i)+"]","before":a[i]if i<len(a)else{"absent":True},"after":b[i]if i<len(b)else{"absent":True}})
   else:difference(a[i],b[i],path+"["+str(i)+"]",rows)
 else:rows.append({"path":path,"before":a,"after":b})
 return rows
def dump(path,value):path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n")
base,original_entries=read(BASE)
core=json.loads((E/"candidate-1b-native/verification.json").read_text())
final=json.loads((E/"candidate-1d-reconnect-cold/verification.json").read_text());fresh=json.loads((E/"candidate-1d-fresh-restore/verification.json").read_text())
assert core["complete"]and final["complete"]and fresh["complete"]
source_pending=read(E/"candidate-1b-native/016-second-cold-complete-full.zip")[0]["captureDrafts"]
capture_id=core["offlineCaptureSaved"]["url"].split("?note=")[1]
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"originalArchive":str(BASE.relative_to(R)),"stages":[]}
try:
 for label,path,next_edit in [
  ("final-cold",E/"candidate-1d-reconnect-cold/008-native-cold-after-sync-complete.zip",False),
  ("fresh-restored",E/"candidate-1d-fresh-restore/005-fresh-native-reexport.zip",False),
  ("fresh-next-edit",E/"candidate-1d-fresh-restore/008-fresh-next-edit-native-full.zip",True),
 ]:
  value,entries=read(path);stage={"label":label,"archive":str(path.relative_to(R)),"notes":[],"collections":[],"media":[]}
  assert value["format"]==base["format"]and value["version"]==base["version"]
  for key in ("workspaces","notebooks","links"):
   assert value[key]==base[key],key
   stage["collections"].append({"name":key,"wholeObjectAndOrderExact":True,"count":len(base[key])})
  for key in ("versions","aliases"):
   for item in base[key]:assert item in value[key],(label,key,item)
   indices=[value[key].index(item)for item in base[key]];assert indices==sorted(indices),(label,key,indices)
   stage["collections"].append({"name":key,"everyCompleteOriginalObjectAndRelativeOrderExact":True,"originalCount":len(base[key]),"currentCount":len(value[key])})
  for old in base["notes"]:
   note=next(item for item in value["notes"]if item["id"]==old["id"])
   expected_addition=old["id"]==NOTE2 or(next_edit and old["id"]==NOTE4)
   if expected_addition:
    blocks=old["content"]["blocks"];assert note["content"]["blocks"][:len(blocks)]==blocks,(label,old["id"],"Original full block objects changed")
    assert len(note["content"]["blocks"])==len(blocks)+1,(label,old["id"],"Unexpected block additions")
    for key,item in old["content"].items():
     if key!="blocks":assert note["content"][key]==item
   else:assert note["content"]==old["content"],(label,old["id"],"Complete original content changed")
   for key in("id","kind","notebook_id","created_at","parent_page_id"):
    if key in old:assert note[key]==old[key],(label,old["id"],key)
   stage["notes"].append({"id":old["id"],"completeOriginalContentPresent":True,"originalBlocks":len(old["content"]["blocks"]),"currentBlocks":len(note["content"]["blocks"]),"exactNativeEditAppendOnly":expected_addition,"allFieldDifferences":difference(old,note)})
  assert value["captureDrafts"]==source_pending
  pending=base["captureDrafts"][0]
  committed=next(item for item in value["notes"]if item["id"]==capture_id)
  assert pending["data"]["notebookId"]==committed["notebook_id"]
  text="\n".join("".join(item.get("text","")for item in block.get("content",[])if isinstance(item,dict))for block in committed["content"]["blocks"]if isinstance(block.get("content"),list))
  assert pending["data"]["text"]in text
  for i,file in enumerate(pending["files"]):
   metadata=committed["content"]["captureFiles"][i]
   assert all(metadata[key]==file[key]for key in("name","type","lastModified"))
   attachment=next(item for item in value["attachments"]if item["id"]==metadata["id"])
   assert entries["attachments/"+attachment["path"]]==original_entries[file["path"]]
  stage["originalPendingCommitted"]={"noteId":capture_id,"entireOriginalTextPresent":True,"selectedNotebookPreserved":True,"wholeOriginalFileBytesAndMetadataExact":True}
  for attachment in value["attachments"]:
   raw=entries["attachments/"+attachment["path"]];fixture=E/"fixtures"/attachment["name"]
   assert fixture.is_file()and raw==fixture.read_bytes(),(label,attachment)
   stage["media"].append({"id":attachment["id"],"note_id":attachment["note_id"],"name":attachment["name"],"mime":attachment["mime"],"bytes":len(raw),"completeOriginalBytesExact":True})
  for draft in value["captureDrafts"]:
   for file in draft["files"]:assert entries[file["path"]]==(E/"fixtures"/file["name"]).read_bytes()
  prefix=O/(label+"-complete-original-comparison")
  with (O/(label+"-process.log")).open("w")as log:proc=subprocess.run(["node",str(D/"compare-native-complete.mjs"),str(BASE),str(path),str(prefix)],cwd=W,stdout=log,stderr=subprocess.STDOUT,timeout=90)
  assert proc.returncode==0
  comparison=json.loads(prefix.with_suffix(".json").read_text())
  for item in comparison["nativeBinaries"]:
   changed=item["path"]=="documents/"+NOTE2+".bin"or(next_edit and item["path"]=="documents/"+NOTE4+".bin")
   if not changed:assert item["entireDecodedObjectEqual"],(label,item["path"])
  assert all(item["bytesExact"]for item in comparison["originalAttachments"])
  stage["completeManifestDifferencesFile"]=str(prefix.with_suffix(".json").relative_to(R))
  stage["entireOriginalVersionsAndUneditedDocumentsDecodedExactly"]=True
  stage["wholeCurrentPendingCaptureExact"]=True
  result["stages"].append(stage)
 result["complete"]=True
finally:
 dump(O/"verification.json",result)
 print(json.dumps({"complete":result["complete"],"stages":len(result["stages"]),"output":str(O.relative_to(R))},ensure_ascii=False))
