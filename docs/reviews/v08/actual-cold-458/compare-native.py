import json, sys, zipfile
from pathlib import Path

def index_records(value, key):
    if not isinstance(value,list): return None
    if key=="aliases": return {(x.get("title"),x.get("note_id")):x for x in value}
    if all(isinstance(x,dict) and ("id" in x or "key" in x) for x in value):
        return {x.get("id",x.get("key")):x for x in value}
    return None

before_path,after_path,report_path=map(Path,sys.argv[1:4])
with zipfile.ZipFile(before_path) as bz,zipfile.ZipFile(after_path) as az:
    before=json.loads(bz.read("workspace.json")); after=json.loads(az.read("workspace.json"))
    report={"before":str(before_path),"after":str(after_path),"counts":{},"collections":{},"otherChanges":{}}
    for key,value in before.items():
        next_value=after.get(key)
        if isinstance(value,(dict,list)):report["counts"][key]={"before":len(value),"after":len(next_value) if isinstance(next_value,(dict,list)) else None}
        original=index_records(value,key);result=index_records(next_value,key)
        if original is not None and result is not None:
            missing=[str(k) for k in original if k not in result]
            additions=[str(k) for k in result if k not in original]
            changes=[]
            for identity,item in original.items():
                if identity in result and item!=result[identity]:
                    changed={field:{"before":item.get(field),"after":result[identity].get(field)} for field in set(item)|set(result[identity]) if item.get(field)!=result[identity].get(field)}
                    changes.append({"id":str(identity),"fields":changed})
            report["collections"][key]={"missing":missing,"added":additions,"changed":changes}
        elif value!=next_value:report["otherChanges"][key]={"before":value,"after":next_value}
    relocated={item["id"]:item for item in after["attachments"]}
    media=[]
    for item in before["attachments"]:
        target=relocated.get(item["id"])
        source_path="attachments/"+item["path"]
        target_path="attachments/"+target["path"] if target else None
        present=bool(target_path and target_path in az.namelist())
        media.append({"id":item["id"],"name":item["name"],"source":source_path,"target":target_path,"present":present,"sameBytes":present and bz.read(source_path)==az.read(target_path)})
    for name in bz.namelist():
        if name.startswith("capture-drafts/"):
            present=name in az.namelist()
            media.append({"source":name,"target":name,"present":present,"sameBytes":present and bz.read(name)==az.read(name)})
    report["originalMedia"]={"count":len(media),"preserved":sum(item["sameBytes"] for item in media),"files":media}
    originals=[name for name in bz.namelist() if name.startswith("versions/")]
    report["originalVersionPayloads"]={"count":len(originals),"missing":[n for n in originals if n not in az.namelist()],"changed":[n for n in originals if n in az.namelist() and bz.read(n)!=az.read(n)]}
report_path.write_text(json.dumps(report,ensure_ascii=False,indent=2))
summary={**report,"collections":{k:{"missing":len(v["missing"]),"added":len(v["added"]),"changed":[{"id":x["id"],"fields":list(x["fields"])} for x in v["changed"]]} for k,v in report["collections"].items()},"otherChanges":list(report["otherChanges"]),"originalMedia":{k:v for k,v in report["originalMedia"].items() if k!="files"}}
print(json.dumps(summary,ensure_ascii=False,indent=2))
