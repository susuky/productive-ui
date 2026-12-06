#!/usr/bin/env python3
"""Save the complete transfer comparison and freeze the four-file frontend patch."""
from pathlib import Path
import difflib,json,shutil,zipfile
ROOT=Path("/home/nvidia/ping/productive-ui"); ART=ROOT/".artifacts/kanso-refinement-48"
DOCS=ROOT/"docs/reviews/v08/kanso-refinement-48";EV=ROOT/"evidence/v08/kanso-refinement-48"
flow=EV/"workflows-complete-04"
original_path=ROOT/"evidence/v08/kanso-refinement-42/native/candidate-before-import.zip"
before_path=flow/"source-before-transfer.zip";after_path=flow/"fresh-after-browser-reopen.zip"
with zipfile.ZipFile(original_path) as original_zip,zipfile.ZipFile(before_path) as before_zip,zipfile.ZipFile(after_path) as after_zip:
    original=json.loads(original_zip.read("workspace.json"));before=json.loads(before_zip.read("workspace.json"));after=json.loads(after_zip.read("workspace.json"))
    original_attachments={item["id"]:item for item in original["attachments"]}
    after_attachments={item["id"]:item for item in after["attachments"]}
    attachments=[]
    for item in before["attachments"]:
        new=after_attachments[item["id"]];old=original_attachments.get(item["id"])
        original_entry="attachments/"+old["path"] if old else None
        before_entry="attachments/"+item["path"];after_entry="attachments/"+new["path"]
        before_bytes=before_zip.read(before_entry);after_bytes=after_zip.read(after_entry)
        attachments.append({"id":item["id"],"original":old,"before":item,"after":new,"originalEntry":original_entry,"beforeEntry":before_entry,"afterEntry":after_entry,"byteLength":len(before_bytes),"beforeAfterBytesEqual":before_bytes==after_bytes,"originalBytesEqual":original_zip.read(original_entry)==before_bytes if original_entry else None})
before_notes={note["id"]:note for note in before["notes"]};after_notes={note["id"]:note for note in after["notes"]}
differences=json.loads((flow/"workspace-all-field-differences.json").read_text())
result={"originalWorkspace":original,"beforeWorkspace":before,"afterWorkspace":after,"allFieldDifferences":differences,"all28NotesEqual":all(note==after_notes.get(note["id"]) for note in before["notes"]),"allOriginal24NotesEqual":all(note==before_notes.get(note["id"])==after_notes.get(note["id"]) for note in original["notes"]),"allLinksEqual":before["links"]==after["links"],"allOriginalLinksPresent":all(link in before["links"] and link in after["links"] for link in original["links"]),"attachments":attachments,"noteCount":len(after["notes"]),"allAttachmentBytesEqual":all(item["beforeAfterBytesEqual"] and item["originalBytesEqual"] for item in attachments)}
(flow/"complete-transfer-result.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
expected=["src/App.tsx","src/components/KnowledgeDesk.tsx","src/components/CanvasEditor.tsx","src/workspace-modern.css"]
before_source=ART/"source-before";candidate=ART/"source-candidate";final=ART/"source-final"
actual=[]
for path in before_source.rglob("*"):
    if path.is_file() and "node_modules" not in path.parts:
        relative=path.relative_to(before_source)
        target=candidate/relative
        if not target.exists() or path.read_bytes()!=target.read_bytes():actual.append(relative.as_posix())
for path in candidate.rglob("*"):
    if path.is_file() and "node_modules" not in path.parts and not (before_source/path.relative_to(candidate)).exists():actual.append(path.relative_to(candidate).as_posix())
assert sorted(actual)==sorted(expected),actual
shutil.copytree(candidate,final,symlinks=True)
patch=""
for relative in expected:
    for name,source in [("source-before",before_source),("source-after",final)]:
        target=DOCS/name/relative;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(source/relative,target)
    patch+="".join(difflib.unified_diff((before_source/relative).read_text().splitlines(True),(final/relative).read_text().splitlines(True),fromfile="a/"+relative,tofile="b/"+relative))
(DOCS/"source.patch").write_text(patch)
(EV/"frozen-source-scope.json").write_text(json.dumps({"changedPaths":actual,"frozenSource":str(final),"frozenDist":str(ART/"dist-final"),"sourceBefore":str(before_source),"patch":str(DOCS/"source.patch")},ensure_ascii=False,indent=2))
print(json.dumps({"all28NotesEqual":result["all28NotesEqual"],"allOriginal24NotesEqual":result["allOriginal24NotesEqual"],"allLinksEqual":result["allLinksEqual"],"allAttachmentBytesEqual":result["allAttachmentBytesEqual"],"differencePaths":[item["path"] for item in differences],"changedPaths":actual},ensure_ascii=False),flush=True)
