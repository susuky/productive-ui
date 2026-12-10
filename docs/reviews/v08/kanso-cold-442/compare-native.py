import json, zipfile, pathlib, sys
base_path, actual_path, output = map(pathlib.Path, sys.argv[1:4])
def read(p):
    z = zipfile.ZipFile(p)
    return z, json.loads(z.read("workspace.json"))
bz, base = read(base_path)
az, actual = read(actual_path)
def diff(a,b,p=""):
    out=[]
    if type(a) is not type(b):
        return [{"path":p,"expected":a,"actual":b}]
    if isinstance(a,dict):
        for k in a.keys()|b.keys():
            if k not in a: out.append({"path":p+"/"+k,"added":b[k]})
            elif k not in b: out.append({"path":p+"/"+k,"removed":a[k]})
            else: out.extend(diff(a[k],b[k],p+"/"+k))
    elif isinstance(a,list):
        if a!=b: out.append({"path":p,"expected":a,"actual":b})
    elif a!=b: out.append({"path":p,"expected":a,"actual":b})
    return out
collections={}
for key,value in base.items():
    cur=actual.get(key)
    if isinstance(value,list) and value and isinstance(value[0],dict) and "id" in value[0]:
        amap={v["id"]:v for v in cur}
        original_ids=[v["id"] for v in value]
        filtered_ids=[v["id"] for v in cur if v["id"] in original_ids]
        d=[]
        for v in value:
            if v["id"] not in amap: d.append({"removed":v})
            else: d.extend(diff(v,amap[v["id"]],key+"/"+str(v["id"])))
        collections[key]={"original_count":len(value),"actual_count":len(cur),"original_order":original_ids,"actual_original_order":filtered_ids,"original_order_equal":original_ids==filtered_ids,"original_full_value_differences":d,"added_values":[v for v in cur if v["id"] not in original_ids]}
    else:
        collections[key]={"complete_value_differences":diff(value,cur,key)}
binary=[]
actual_attachments={v["id"]:v for v in actual.get("attachments",[])}
relocated={"attachments/"+v["path"]:"attachments/"+actual_attachments[v["id"]]["path"] for v in base.get("attachments",[]) if v["id"] in actual_attachments}
for n in bz.namelist():
    if n.endswith("/") or n=="workspace.json": continue
    an=relocated.get(n,n)
    aa=an in az.namelist()
    binary.append({"name":n,"actual_name":an,"original_bytes":len(bz.read(n)),"actual_bytes":len(az.read(an)) if aa else None,"direct_byte_equal":aa and bz.read(n)==az.read(an)})
result={"baseline":str(base_path),"actual":str(actual_path),"collections":collections,"binary":binary,"all_original_binary_equal":all(v["direct_byte_equal"] for v in binary)}
output.parent.mkdir(parents=True,exist_ok=True)
output.write_text(json.dumps(result,ensure_ascii=False,indent=2))
output.with_suffix(".baseline-full.json").write_text(json.dumps(base,ensure_ascii=False,indent=2))
output.with_suffix(".actual-full.json").write_text(json.dumps(actual,ensure_ascii=False,indent=2))
print(json.dumps({"output":str(output),"collections":{k:{"order_equal":v.get("original_order_equal"),"differences":len(v.get("original_full_value_differences",v.get("complete_value_differences",[]))),"added":len(v.get("added_values",[]))} for k,v in collections.items()},"binary_entries":len(binary),"all_original_binary_equal":result["all_original_binary_equal"]},ensure_ascii=False))
