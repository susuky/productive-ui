import json,sys,zipfile,os
original_path, final_path, expected_path, report_path=sys.argv[1:5]
oz,fz=zipfile.ZipFile(original_path),zipfile.ZipFile(final_path)
o,f=json.loads(oz.read("workspace.json")),json.loads(fz.read("workspace.json"))
expected=json.load(open(expected_path))
def keyed(xs): return {x["id"]:x for x in xs}
def block_text(b):
    c=b.get("content",[])
    if isinstance(c,str): return c
    return "".join(x.get("text","") if isinstance(x,dict) else str(x) for x in c)
om,fm=keyed(o["notes"]),keyed(f["notes"])
note_changes=[]
for key,old in om.items():
    new=fm.get(key)
    if new is None: note_changes.append({"id":key,"missing":True})
    elif old!=new:
        note_changes.append({"id":key,"title":old["title"],"changedFields":[k for k in old.keys()|new.keys() if old.get(k)!=new.get(k)]})
preserved={}
for section in ["versions","links","aliases"]:
    original_records=o[section]
    preserved[section]={"originalCount":len(original_records),"finalCount":len(f[section]),"allOriginalRecordsEqual":all(x in f[section] for x in original_records),"missingOrChangedOriginalRecords":[x for x in original_records if x not in f[section]]}
sections={k:o[k]==f.get(k) for k in ["workspaces","notebooks","settings","agent","courses","personalTasks","graphDismissals","notionImports","htmlAssets","format","version"]}
long_id=expected["longId"]
ob,fb=om[long_id]["content"]["blocks"],fm[long_id]["content"]["blocks"]
obm,fbm=keyed(ob),keyed(fb)
changed_blocks=[{"id":key,"before":old,"after":fbm.get(key)} for key,old in obm.items() if old!=fbm.get(key)]
added_blocks=[x for x in fb if x["id"] not in obm]
long_report={"originalBlockCount":len(ob),"finalBlockCount":len(fb),"missingOriginalBlockIds":[k for k in obm if k not in fbm],"originalBlockOrderRetained":[x["id"] for x in ob]==[x["id"] for x in fb if x["id"] in obm],"changedExistingBlocks":changed_blocks,"addedBlocks":added_blocks,"twoRewritesExact":sorted(block_text(x["after"]) for x in changed_blocks if x["after"])==sorted(expected["longRewrites"]),"appendParagraphsPresent":all(t in [block_text(b) for b in fb] for t in expected["longAppends"])}
created=[]
for item in expected["createdNotes"]:
    note=fm.get(item["id"])
    texts=[block_text(b) for b in note["content"]["blocks"] if block_text(b)] if note else None
    created.append({"id":item["id"],"title":note["title"] if note else None,"expectedTitle":item["title"],"allParagraphsInExactOrder":texts==item["paragraphs"],"expectedParagraphs":item["paragraphs"],"actualParagraphs":texts})
drafts=[]
for d in o["captureDrafts"]:
    found=next((x for x in f["captureDrafts"] if x["key"]==d["key"]),None)
    exp=d["data"]["text"]+"".join("\n"+x for x in expected["draftAppends"])
    drafts.append({"key":d["key"],"textExactlyExpected":found and found["data"]["text"]==exp,"originalPrefixRetained":found and found["data"]["text"].startswith(d["data"]["text"]),"filesMetadataEqual":found and found["files"]==d["files"],"expectedText":exp,"actualText":found["data"]["text"] if found else None,"otherDataFieldsEqual":found and {k:v for k,v in d["data"].items() if k!="text"}=={k:v for k,v in found["data"].items() if k!="text"}})
attachments=[]
for a in o["attachments"]:
    b=next((x for x in f["attachments"] if x["id"]==a["id"]),None)
    source="attachments/"+a["path"]
    target="attachments/"+b["path"] if b else None
    attachments.append({"id":a["id"],"name":a["name"],"sourcePath":source,"finalPath":target,"metadataExceptPathEqual":b and {k:v for k,v in a.items() if k!="path"}=={k:v for k,v in b.items() if k!="path"},"bytesEqual":b and oz.read(source)==fz.read(target),"sourceBytes":len(oz.read(source)),"finalBytes":len(fz.read(target)) if b else None})
version_members=[name for name in oz.namelist() if name.startswith("versions/")]
version_bytes={"count":len(version_members),"allOriginalVersionMembersEqual":all(name in fz.namelist() and oz.read(name)==fz.read(name) for name in version_members),"differentOrMissing":[name for name in version_members if name not in fz.namelist() or oz.read(name)!=fz.read(name)]}
docs=[]
for key in om:
    name="documents/"+key+".bin"
    docs.append({"noteId":key,"existsOriginal":name in oz.namelist(),"existsFinal":name in fz.namelist(),"equal":name in oz.namelist() and name in fz.namelist() and oz.read(name)==fz.read(name),"intentionallyEdited":key==long_id})
draft_members=[name for name in oz.namelist() if name.startswith("capture-drafts/")]
draft_bytes={"count":len(draft_members),"allOriginalDraftFilesEqual":all(name in fz.namelist() and oz.read(name)==fz.read(name) for name in draft_members)}
md=[]
paths=[(a["path"],next(x for x in f["attachments"] if x["id"]==a["id"])["path"]) for a in o["attachments"]]
for name in oz.namelist():
    if not name.endswith(".md"): continue
    before=oz.read(name)
    mapped=before
    for x,y in paths:mapped=mapped.replace(x.encode(),y.encode())
    after=fz.read(name) if name in fz.namelist() else None
    md.append({"path":name,"rawBytesEqual":before==after,"equalAfterObservedAttachmentPathReplacement":mapped==after})
report={"method":"Complete direct JSON-value and byte comparisons. No hashes or checksums.","original":original_path,"final":final_path,"counts":{k:{"original":len(v),"final":len(f[k])} for k,v in o.items() if isinstance(v,list)},"unchangedSections":sections,"originalNoteChanges":note_changes,"preservedOriginalRecords":preserved,"longDocument":long_report,"createdNotes":created,"drafts":drafts,"originalAttachments":attachments,"originalVersionBytes":version_bytes,"originalDocumentBytes":docs,"originalDraftFileBytes":draft_bytes,"originalMarkdownFiles":md}
json.dump(report,open(report_path,"w"),ensure_ascii=False,indent=2)
print(json.dumps({"report":report_path,"counts":report["counts"],"originalNoteChanges":note_changes,"unchangedSections":sections,"preservedOriginalRecords":{k:{x:y for x,y in v.items() if x!="missingOrChangedOriginalRecords"} for k,v in preserved.items()},"longDocument":{"originalBlockCount":len(ob),"finalBlockCount":len(fb),"missingOriginalBlocks":long_report["missingOriginalBlockIds"],"originalBlockOrderRetained":long_report["originalBlockOrderRetained"],"changedExistingBlockCount":len(changed_blocks),"addedBlockCount":len(added_blocks),"twoRewritesExact":long_report["twoRewritesExact"],"appendsPresent":long_report["appendParagraphsPresent"]},"newNotesComplete":[x["allParagraphsInExactOrder"] for x in created],"draftTextsExact":[x["textExactlyExpected"] for x in drafts],"allAttachmentBytesEqual":all(x["bytesEqual"] for x in attachments),"allAttachmentMetadataExceptPathEqual":all(x["metadataExceptPathEqual"] for x in attachments),"versionBytes":version_bytes,"originalUnchangedDocumentBytesEqual":all(x["equal"] for x in docs if not x["intentionallyEdited"]),"draftBytes":draft_bytes,"markdownDifferencesAfterPathReplacement":[x["path"] for x in md if not x["equalAfterObservedAttachmentPathReplacement"]]},ensure_ascii=False))
