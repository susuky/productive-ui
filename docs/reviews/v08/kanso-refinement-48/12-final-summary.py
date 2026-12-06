#!/usr/bin/env python3
"""Summarize the already captured rendering and complete native comparisons."""
from pathlib import Path
import json
ROOT=Path("/home/nvidia/ping/productive-ui")
EV=ROOT/"evidence/v08/kanso-refinement-48"
def read(path): return json.loads(path.read_text())
scenes=[]
for path in sorted((EV/"render-final").glob("final-*.json")):
    if path.name.endswith("-measurements.json"): continue
    final=read(path)
    baseline_path=EV/"render-01"/path.name.replace("final-","before-",1)
    before=read(baseline_path)
    scenes.append({"file":str(path.relative_to(ROOT)),"viewport":final["viewport"],"documentWidth":final["documentWidth"],"noDocumentHorizontalOverflow":final["documentWidth"]<=final["viewport"]["width"],"completeEditorTextEqualsBefore":final["editorText"]==before["editorText"],"completeTitleEqualsBefore":final["title"]==before["title"]})
text=[]
for path in sorted((EV/"render-final").glob("*-measurements.json")):
    data=read(path)
    row={k:v for k,v in data.items() if k not in ["measurements","added"]}
    row["file"]=str(path.relative_to(ROOT))
    row["disconnectedElements"]=[{"selector":m.get("selector"),"classes":m.get("classes"),"label":m.get("label")} for m in data["measurements"] if not m.get("connected")]
    text.append(row)
titles=[{"file":str(p.relative_to(ROOT)),**read(p)} for p in sorted((EV/"workflows-complete-04").glob("full-title-*.json")) if "measurements" not in p.name and "-view-" not in p.name]
transfer=read(EV/"workflows-complete-04/complete-transfer-result.json")
sticky=read(EV/"new-sticky-before-complete/complete-native-before-after.json")
def booleans(data,path=""):
    result={}
    if isinstance(data,dict):
        for k,v in data.items():
            if isinstance(v,bool):result[path+"/"+k]=v
            elif isinstance(v,(list,dict)):result.update(booleans(v,path+"/"+k))
    elif isinstance(data,list):
        for i,v in enumerate(data):
            if isinstance(v,(list,dict)):result.update(booleans(v,path+"/"+str(i)))
    return result
workflow_paths=["workflows-01/first-note-save.json","workflows-01/first-note-full-browser-reopen.json","workflows-01/middle-edit-complete.json","workflows-01/middle-edit-reload.json","workflows-01/06-external-copy.json","workflows-final-03/native-sticky-complete.json"]
workflows=[]
for relative in workflow_paths:
    p=EV/relative
    workflows.append({"file":str(p.relative_to(ROOT)),"checks":booleans(read(p))})
summary={"frozenSourceScope":read(EV/"frozen-source-scope.json"),"renderedDirectionScreenshotCount":len(list((EV/"render-01").glob("*.png"))),"finalScreenshotCount":len(list((EV/"render-final").glob("*.png"))),"matchedFinalScenes":scenes,"allMatchedFinalScenesHaveNoDocumentHorizontalOverflow":all(s["noDocumentHorizontalOverflow"] for s in scenes),"allMatchedFinalScenesKeepCompleteEditorText":all(s["completeEditorTextEqualsBefore"] for s in scenes),"allMatchedFinalScenesKeepCompleteTitle":all(s["completeTitleEqualsBefore"] for s in scenes),"trueTextEnlargement":text,"expandedTitles":titles,"workflows":workflows,"nativeTransfer":{k:transfer[k] for k in ["noteCount","all28NotesEqual","allOriginal24NotesEqual","allLinksEqual","allOriginalLinksPresent","allAttachmentBytesEqual"]},"workspaceDifferencePaths":[d["path"] for d in transfer["allFieldDifferences"]],"newNativeStickyChecks":booleans(sticky)}
(EV/"verification-summary.json").write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in summary.items() if k not in ["trueTextEnlargement","matchedFinalScenes","expandedTitles","frozenSourceScope"]},ensure_ascii=False))
print("TEXT",json.dumps([{k:t[k] for k in ["file","elementCount","connectedCount","disconnectedCount","addedCount","fontMismatchCount","numericLineHeightMismatchCount","complete"]} for t in text],ensure_ascii=False))
print("TITLES",json.dumps(titles,ensure_ascii=False))
print("CONTROLS",json.dumps([c for c in read(EV/"render-final/final-empty-desktop-text-200.json")["controls"] if "新增筆記" in str(c) or "所有筆記" in str(c)],ensure_ascii=False))
