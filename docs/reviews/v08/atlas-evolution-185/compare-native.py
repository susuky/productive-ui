"""Read only native exports and compare every field and original media bytes.
The native format already contains chunk labels/checksum fields. This reader
transcribes those existing fields; it calculates no digest or checksum.
"""
from pathlib import Path
import json, struct
from collections import Counter
MAGIC=b"TRAINING-ATLAS-BACKUP\n"
def decode_native(path, output_dir=None):
    path=Path(path); raw=path.read_bytes()
    if not raw.startswith(MAGIC):
        data=json.loads(raw)
        return {"path":str(path),"format":"json","json":data,"raw":raw}
    at=len(MAGIC); length=struct.unpack("<I",raw[at:at+4])[0]; at+=4
    header=json.loads(raw[at:at+length]); at+=length
    frames=[]; payloads={}
    while at<len(raw):
        start=at
        native_label=raw[at:at+32].hex(); at+=32
        length=struct.unpack("<I",raw[at:at+4])[0]; at+=4
        payload=raw[at:at+length]; at+=length
        assert len(payload)==length
        frames.append({"offset":start,"nativeLabel":native_label,"byteLength":length})
        payloads[native_label]=payload
    assert at==len(raw)
    entries=[]
    for entry in header["entries"]:
        content=b"".join(payloads[c["sha256"]] for c in entry["chunks"])
        assert len(content)==entry["byteLength"]
        entries.append({"metadata":entry,"bytes":content})
    record_entry=next(e for e in entries if e["metadata"]["type"]=="records")
    rows=[json.loads(line) for line in record_entry["bytes"].splitlines()]
    result={"path":str(path),"format":"atlas","header":header,"frames":frames,"entries":entries,"rows":rows,"raw":raw}
    if output_dir:
        out=Path(output_dir); out.mkdir(parents=True,exist_ok=True)
        (out/"header.json").write_text(json.dumps(header,ensure_ascii=False,indent=2))
        (out/"native-frames.json").write_text(json.dumps(frames,indent=2))
        (out/"records.jsonl").write_bytes(record_entry["bytes"])
        (out/"records-expanded.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2))
        for e in entries:
            if e["metadata"]["type"]=="media":
                (out/e["metadata"]["name"]).write_bytes(e["bytes"])
    return result
def differences(a,b,path="$"):
    found=[]
    if type(a)!=type(b):
        return [{"path":path,"before":a,"after":b,"difference":"type"}]
    if isinstance(a,dict):
        for k in a:
            if k not in b:found.append({"path":path+"."+k,"before":a[k],"difference":"missing"})
            else:found.extend(differences(a[k],b[k],path+"."+k))
        for k in b:
            if k not in a:found.append({"path":path+"."+k,"after":b[k],"difference":"added"})
    elif isinstance(a,list):
        if len(a)!=len(b):found.append({"path":path+".length","before":len(a),"after":len(b),"difference":"length"})
        for i in range(max(len(a),len(b))):
            if i>=len(a):found.append({"path":path+f"[{i}]","after":b[i],"difference":"added"})
            elif i>=len(b):found.append({"path":path+f"[{i}]","before":a[i],"difference":"missing"})
            else:found.extend(differences(a[i],b[i],path+f"[{i}]"))
    elif a!=b:found.append({"path":path,"before":a,"after":b,"difference":"value"})
    return found
def compare_native(a_path,b_path,case,outroot,original_media):
    dest=Path(outroot)/case
    a=decode_native(a_path,dest/"source")
    b=decode_native(b_path,dest/"restored")
    result={"case":case,"source":str(a_path),"restored":str(b_path),"method":"Direct recursive comparison of every field and array position; direct complete media byte equality. Existing native metadata fields are compared without calculating new digests."}
    if a["format"]!=b["format"]:
        result["formatDifference"]=[a["format"],b["format"]]
    if a["format"]=="atlas" and b["format"]=="atlas":
        result["headerDifferences"]=differences(a["header"],b["header"],"header")
        result["frameDifferences"]=differences(a["frames"],b["frames"],"nativeFrames")
        result["recordDifferences"]=differences(a["rows"],b["rows"],"records")
        ar=[x["value"] for x in a["rows"] if x["type"]=="record"]
        br=[x["value"] for x in b["rows"] if x["type"]=="record"]
        result["sourceCounts"]=dict(Counter(x["kind"] for x in ar))
        result["restoredCounts"]=dict(Counter(x["kind"] for x in br))
        result["recordOrderAndIDsEqual"]=[(x["kind"],x["id"]) for x in ar]==[(x["kind"],x["id"]) for x in br]
        result["allDataObjectsAndArrayOrderEqual"]=[x["data"] for x in ar]==[x["data"] for x in br]
        result["allRevisionsEqual"]=[x["revision"] for x in ar]==[x["revision"] for x in br]
        result["allRecordTimestampsEqual"]=[(x["createdAt"],x["updatedAt"],x["deletedAt"]) for x in ar]==[(x["createdAt"],x["updatedAt"],x["deletedAt"]) for x in br]
        result["media"]=[]
        ae=[x for x in a["entries"] if x["metadata"]["type"]=="media"]
        be=[x for x in b["entries"] if x["metadata"]["type"]=="media"]
        for i,x in enumerate(ae):
            y=be[i] if i<len(be) else None; original=Path(original_media)/x["metadata"]["name"]
            result["media"].append({"sourceId":x["metadata"]["id"],"restoredId":y["metadata"]["id"] if y else None,"name":x["metadata"]["name"],"sourceBytes":len(x["bytes"]),"restoredBytes":len(y["bytes"]) if y else None,"allBytesEqual":y is not None and x["bytes"]==y["bytes"],"sourceEqualsCompleteOriginal":x["bytes"]==original.read_bytes(),"restoredEqualsCompleteOriginal":y is not None and y["bytes"]==original.read_bytes()})
        result["nativeContainerRawBytesEqual"]=a["raw"]==b["raw"]
    else:result["allDifferences"]=differences(a.get("json"),b.get("json"))
    dest.mkdir(parents=True,exist_ok=True)
    (dest/"comparison-full.json").write_text(json.dumps(result,ensure_ascii=False,indent=2))
    print(json.dumps({k:v for k,v in result.items() if k not in ["headerDifferences","recordDifferences","frameDifferences"]},ensure_ascii=False))
    print("DIFFERENCE_COUNTS",{k:len(result[k]) for k in ["headerDifferences","recordDifferences","frameDifferences"] if k in result})
    return result
