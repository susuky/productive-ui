import json, sys, zipfile, os

source_path, result_path, report_path = sys.argv[1:4]
source_zip = zipfile.ZipFile(source_path)
result_zip = zipfile.ZipFile(result_path)
source = json.loads(source_zip.read("workspace.json"))
result = json.loads(result_zip.read("workspace.json"))

def differences(a, b, path=""):
    if a == b:
        return []
    if isinstance(a, dict) and isinstance(b, dict):
        out = []
        for key in a.keys() | b.keys():
            p = path + "/" + str(key)
            if key not in b: out.append({"path":p, "change":"removed", "before":a[key]})
            elif key not in a: out.append({"path":p, "change":"added", "after":b[key]})
            else: out.extend(differences(a[key], b[key], p))
        return out
    if isinstance(a, list) and isinstance(b, list):
        for key in ("id", "key"):
            if all(isinstance(x, dict) and key in x for x in a+b):
                left = {str(x[key]):x for x in a}
                right = {str(x[key]):x for x in b}
                if len(left)==len(a) and len(right)==len(b):
                    out = differences(left, right, path)
                    if [x[key] for x in a] != [x[key] for x in b]:
                        out.append({"path":path, "change":"record-order", "before":[x[key] for x in a], "after":[x[key] for x in b]})
                    return out
        if len(a)==len(b):
            out=[]
            for i,(x,y) in enumerate(zip(a,b)): out.extend(differences(x,y,path+"/"+str(i)))
            return out
    return [{"path":path, "change":"changed", "before":a, "after":b}]

left_names = set(source_zip.namelist())
right_names = set(result_zip.namelist())
same, changed = [], []
for name in sorted(left_names & right_names):
    if name == "workspace.json": continue
    a,b = source_zip.read(name), result_zip.read(name)
    if a == b: same.append(name)
    else: changed.append({"path":name,"sourceBytes":len(a),"resultBytes":len(b)})
report = {
    "method":"Direct comparison of every native JSON value and every original archive member's bytes; no hashes.",
    "source":source_path,"result":result_path,
    "sourceBytes":os.path.getsize(source_path),"resultBytes":os.path.getsize(result_path),
    "sections":{key:{"equal":source.get(key)==result.get(key),"sourceCount":len(source[key]) if isinstance(source.get(key),list) else None,"resultCount":len(result[key]) if isinstance(result.get(key),list) else None} for key in source.keys()|result.keys()},
    "valueDifferences":differences(source,result),
    "originalMemberBytes":{"equal":same,"changed":changed,"missing":sorted(left_names-right_names),"added":sorted(right_names-left_names)}
}
with open(report_path,"w") as f: json.dump(report,f,ensure_ascii=False,indent=2)
print(json.dumps({"report":report_path,"sectionEquality":{k:v["equal"] for k,v in report["sections"].items()},"valueDifferenceCount":len(report["valueDifferences"]),"changedOriginalMembers":changed,"missingOriginalMembers":report["originalMemberBytes"]["missing"],"addedMemberCount":len(report["originalMemberBytes"]["added"])},ensure_ascii=False))
