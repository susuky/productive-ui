#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import json,subprocess
R=Path("/home/nvidia/ping/productive-ui");D=R/"docs/reviews/v08/kanso-evolution-198";E=R/"evidence/v08/kanso-evolution-198"
O=E/"complete-import-comparisons";O.mkdir(exist_ok=False)
pairs=[
 ("original-to-baseline",E/"fixtures/baseline-native-full.zip",E/"baseline-native-qualified/003-original-imported-full.zip"),
 ("original-to-candidate",E/"fixtures/baseline-native-full.zip",E/"candidate-1a-native/003-original-imported-full.zip"),
 ("matched-baseline-to-candidate",E/"baseline-native-qualified/003-original-imported-full.zip",E/"candidate-1a-native/003-original-imported-full.zip"),
]
result={"at":datetime.now(timezone.utc).isoformat(),"complete":False,"comparisons":[]}
try:
 for name,before,after in pairs:
  log=O/(name+"-process.log")
  with log.open("w")as stream:p=subprocess.run(["node",str(D/"compare-native-complete.mjs"),str(before),str(after),str(O/name)],cwd=R,stdout=stream,stderr=subprocess.STDOUT,timeout=90)
  item={"name":name,"exit":p.returncode,"log":str(log.relative_to(R))};result["comparisons"].append(item)
  assert p.returncode==0,log.read_text()
  comparison=json.loads((O/(name+".json")).read_text())
  item["completeManifestDifferences"]=comparison["completeManifestDifferences"]
  item["allOriginalMediaBytesExact"]=all(x["bytesExact"]for x in comparison["originalAttachments"])
  item["allFullPendingFilesBytesExact"]=all(file["bytesExact"]for draft in comparison["captureDrafts"]for file in draft["files"])
  item["allFullPendingObjectsExact"]=all(not draft["completeObjectDifferences"]for draft in comparison["captureDrafts"])
  item["allNativeDecodedObjectsEqual"]=all(x["entireDecodedObjectEqual"]for x in comparison["nativeBinaries"])
  item["allIdentityOrdersExact"]=all(x["exactOrder"]for x in comparison["identities"])
  assert item["allOriginalMediaBytesExact"]and item["allFullPendingFilesBytesExact"]and item["allFullPendingObjectsExact"]and item["allNativeDecodedObjectsEqual"]and item["allIdentityOrdersExact"],item
 result["complete"]=True
finally:
 (O/"verification.json").write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
 print(json.dumps({"complete":result["complete"],"comparisons":[{k:v for k,v in x.items()if k!="completeManifestDifferences"}for x in result["comparisons"]]},ensure_ascii=False))
