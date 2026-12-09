import json,sys,zipfile,os
a=zipfile.ZipFile(sys.argv[1]);b=zipfile.ZipFile(sys.argv[2])
wa=json.loads(a.read("workspace.json"));wb=json.loads(b.read("workspace.json"))
by_id={x["id"]:x for x in wb["attachments"]}
records=[]
for item in wa["attachments"]:
    other=by_id.get(item["id"])
    if other is None:
        records.append({"id":item["id"],"name":item["name"],"present":False});continue
    left="attachments/"+item["path"];right="attachments/"+other["path"]
    original=a.read(left);received=b.read(right)
    records.append({"id":item["id"],"name":item["name"],"note_id":item["note_id"],"sourcePath":left,"resultPath":right,"sourceBytes":len(original),"resultBytes":len(received),"equalBytes":original==received,"equalMetadataExceptStoragePath":{k:v for k,v in item.items() if k!="path"}=={k:v for k,v in other.items() if k!="path"}})
drafts=[]
for draft in wa.get("captureDrafts",[]):
    for file in draft.get("files",[]):
        p=file["path"]
        drafts.append({"draft":draft["key"],"path":p,"equalBytes":p in b.namelist() and a.read(p)==b.read(p),"bytes":len(a.read(p))})
report={"method":"Match original attachment records by persistent id, then directly compare original and received bytes and every metadata field except the observed regenerated storage path. Draft files are compared by their native path.","source":sys.argv[1],"result":sys.argv[2],"attachments":records,"draftFiles":drafts,"allOriginalAttachmentsEqual":all(x.get("equalBytes") and x.get("equalMetadataExceptStoragePath") for x in records),"allOriginalDraftFilesEqual":all(x["equalBytes"] for x in drafts)}
with open(sys.argv[3],"w") as f:json.dump(report,f,ensure_ascii=False,indent=2)
print(json.dumps({"attachments":len(records),"draftFiles":len(drafts),"allOriginalAttachmentsEqual":report["allOriginalAttachmentsEqual"],"allOriginalDraftFilesEqual":report["allOriginalDraftFilesEqual"]}))
