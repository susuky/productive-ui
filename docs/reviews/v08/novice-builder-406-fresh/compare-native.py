import sys, json, zipfile, os, copy

before_path, after_path, output_path = sys.argv[1:4]
before_zip, after_zip = zipfile.ZipFile(before_path), zipfile.ZipFile(after_path)
before = json.loads(before_zip.read("workspace.json"))
after = json.loads(after_zip.read("workspace.json"))
replacements = {}
media = []
remaining = list(after.get("attachments", []))
for old in before.get("attachments", []):
    candidates = [new for new in remaining if all(old.get(k) == new.get(k) for k in ["note_id", "name", "mime", "size", "created_at"])]
    match = next((new for new in candidates if before_zip.read("attachments/" + old["path"]) == after_zip.read("attachments/" + new["path"])), None)
    if match:
        remaining.remove(match)
        replacements[match["id"]] = old["id"]
        replacements[match["path"]] = old["path"]
    media.append({"note_id":old["note_id"], "name":old["name"], "original":old["path"], "received":match["path"] if match else None, "bytes":old["size"], "equalOriginalBytes":bool(match)})

def normalized(value):
    if isinstance(value, dict):
        return {k:normalized(v) for k,v in value.items()}
    if isinstance(value, list):
        return [normalized(v) for v in value]
    if isinstance(value, str):
        if value in replacements:
            return replacements[value]
        for new, old in replacements.items():
            value = value.replace("/attachments/" + new, "/attachments/" + old)
        if value[:1] in ("{","["):
            try:
                parsed = json.loads(value)
                if isinstance(parsed, (list, dict)):
                    return json.dumps(normalized(parsed), ensure_ascii=False, sort_keys=True, separators=(",",":"))
            except (ValueError, TypeError):
                pass
    return value

def canonical(value):
    if isinstance(value, dict):
        return {k:canonical(v) for k,v in value.items()}
    if isinstance(value, list):
        return [canonical(v) for v in value]
    if isinstance(value, str) and value[:1] in ("{","["):
        try:
            parsed=json.loads(value)
            if isinstance(parsed, (list,dict)):
                return json.dumps(canonical(parsed),ensure_ascii=False,sort_keys=True,separators=(",",":"))
        except (ValueError,TypeError):
            pass
    return value

left, right = canonical(before), normalized(after)
collections = {}
for key in before:
    if key in ("exported_at", "sourceOrigins"):
        continue
    old, new = left[key], right.get(key)
    identity = "id" if isinstance(old,list) and old and all(isinstance(v,dict) and "id" in v for v in old) else "key" if key=="captureDrafts" else None
    if identity:
        old_by_id = {item[identity]:item for item in old}
        new_by_id = {item[identity]:item for item in new or []}
        missing = [i for i in old_by_id if i not in new_by_id]
        added = [i for i in new_by_id if i not in old_by_id]
        changed = []
        for identifier in old_by_id.keys() & new_by_id.keys():
            a,b=old_by_id[identifier],new_by_id[identifier]
            fields = {field:{"before":a.get(field),"after":b.get(field)} for field in a.keys() | b.keys() if a.get(field)!=b.get(field) or (field in a)!=(field in b)}
            if fields:
                changed.append({"id":identifier,"title":a.get("title"),"fields":fields})
        collections[key]={"beforeCount":len(old),"afterCount":len(new or []),"missing":missing,"added":added,"changed":changed,"existingOrderPreserved":[v[identity] for v in new or [] if v[identity] in old_by_id]==list(old_by_id)}
    else:
        collections[key]={"equal":old==new}
        if old!=new:collections[key].update({"before":old,"after":new})

draft_files=[]
for draft in before.get("captureDrafts",[]):
    received=next((d for d in after.get("captureDrafts",[]) if d["key"]==draft["key"]),None)
    for index,file in enumerate(draft.get("files",[])):
        received_file=received.get("files",[])[index] if received and index<len(received.get("files",[])) else None
        equal=bool(received_file and before_zip.read(file["path"])==after_zip.read(received_file["path"]))
        draft_files.append({"draft":draft["key"],"name":file["name"],"bytes":len(before_zip.read(file["path"])),"equalOriginalBytes":equal})

binary={}
for prefix in ("documents/","versions/"):
    names=[n for n in before_zip.namelist() if n.startswith(prefix)]
    missing=[n for n in names if n not in after_zip.namelist()]
    different=[n for n in names if n not in missing and before_zip.read(n)!=after_zip.read(n)]
    binary[prefix]={"originalFiles":len(names),"missing":missing,"byteIdentical":len(names)-len(missing)-len(different),"different":different}

result={"before":{"path":os.path.abspath(before_path),"bytes":os.path.getsize(before_path)},"after":{"path":os.path.abspath(after_path),"bytes":os.path.getsize(after_path)},"transportChanges":{"exported_at":{"before":before.get("exported_at"),"after":after.get("exported_at")},"sourceOrigins":{"before":before.get("sourceOrigins"),"after":after.get("sourceOrigins")},"attachmentIdAndPathMapping":replacements},"collections":collections,"originalMedia":media,"draftOriginalFiles":draft_files,"nativeBinary":binary}
os.makedirs(os.path.dirname(output_path),exist_ok=True)
with open(output_path,"w") as f:json.dump(result,f,ensure_ascii=False,indent=2)
print(json.dumps({"output":output_path,"collections":{k:({"equal":v["equal"]} if "equal" in v else {"before":v["beforeCount"],"after":v["afterCount"],"missing":v["missing"],"added":v["added"],"changed":[{"id":c["id"],"fields":list(c["fields"])} for c in v["changed"]],"existingOrderPreserved":v["existingOrderPreserved"]}) for k,v in collections.items()},"mediaBytesEqual":all(x["equalOriginalBytes"] for x in media),"draftBytesEqual":all(x["equalOriginalBytes"] for x in draft_files),"nativeBinary":binary},ensure_ascii=False))
