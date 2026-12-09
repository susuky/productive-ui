import sys, json, zipfile
from copy import deepcopy

def load(p):
    z = zipfile.ZipFile(p)
    return z, json.loads(z.read("workspace.json"))

def differences(a, b, p=""):
    if type(a) is not type(b):
        return [{"path": p, "before": a, "after": b}]
    if isinstance(a, dict):
        out = []
        for key in sorted(set(a) | set(b)):
            if key not in a or key not in b:
                out.append({"path": p + "/" + key, "before": a.get(key), "after": b.get(key), "missing": "before" if key not in a else "after"})
            else:
                out += differences(a[key], b[key], p + "/" + key)
        return out
    if isinstance(a, list):
        out = []
        if len(a) != len(b):
            out.append({"path": p, "beforeLength": len(a), "afterLength": len(b)})
        for index, (x, y) in enumerate(zip(a, b)):
            out += differences(x, y, p + "/" + str(index))
        return out
    return [] if a == b else [{"path": p, "before": a, "after": b}]

def norm(w):
    w = deepcopy(w)
    w.pop("exported_at", None)
    w.pop("sourceOrigins", None)
    for x in w["attachments"]:
        x.pop("path", None)
    for x in w["versions"]:
        if isinstance(x.get("content"), str):
            try:
                x["content"] = json.loads(x["content"])
            except ValueError:
                pass
    for section in ["workspaces", "notebooks", "notes", "links", "versions", "attachments"]:
        w[section] = sorted(w[section], key=lambda x: x["id"])
    w["aliases"] = sorted(w["aliases"], key=lambda x: (x.get("title", ""), x.get("note_id", "")))
    w["captureDrafts"] = sorted(w["captureDrafts"], key=lambda x: x["key"])
    return w

def compare(a_path, b_path):
    za, a = load(a_path)
    zb, b = load(b_path)
    na, nb = norm(a), norm(b)
    result = {
        "before": a_path, "after": b_path,
        "method": "Direct comparison of all business fields and original bytes; archive timestamps, origin addresses and attachment storage paths are transport details.",
        "transport": {"exported_at": [a.get("exported_at"), b.get("exported_at")], "sourceOrigins": [a.get("sourceOrigins"), b.get("sourceOrigins")]},
        "counts": {k: [len(a[k]), len(b[k])] for k in ["notes", "notebooks", "links", "versions", "attachments", "captureDrafts"]},
        "businessDifferences": differences(na, nb),
        "perRecord": {}, "attachmentBytes": [], "documentBytes": [], "versionBytes": [], "draftFileBytes": []
    }
    for section in ["notes", "notebooks", "links", "versions", "attachments"]:
        ma, mb = [{x["id"]: x for x in w[section]} for w in [na, nb]]
        result["perRecord"][section] = [{"id": key, "equal": key in ma and key in mb and ma[key] == mb[key]} for key in sorted(set(ma) | set(mb))]
    bm = {x["id"]: x for x in b["attachments"]}
    for old in a["attachments"]:
        new = bm.get(old["id"])
        before = za.read("attachments/" + old["path"])
        after = zb.read("attachments/" + new["path"]) if new else None
        result["attachmentBytes"].append({"id": old["id"], "name": old["name"], "bytes": len(before), "equal": before == after})
    for section, prefix, key in [("notes", "documents", "documentBytes"), ("versions", "versions", "versionBytes")]:
        for item in a[section]:
            p = prefix + "/" + item["id"] + ".bin"
            old = za.read(p) if p in za.namelist() else None
            new = zb.read(p) if p in zb.namelist() else None
            result[key].append({"id": item["id"], "bytes": len(old) if old is not None else None, "equal": old == new})
    db = {x["key"]: x for x in b["captureDrafts"]}
    for draft in a["captureDrafts"]:
        other = db.get(draft["key"])
        for index, f in enumerate(draft["files"]):
            old = za.read(f["path"])
            new = zb.read(other["files"][index]["path"]) if other and index < len(other["files"]) else None
            result["draftFileBytes"].append({"draft": draft["key"], "name": f["name"], "bytes": len(old), "equal": old == new})
    result["passed"] = not result["businessDifferences"] and all(x["equal"] for k in ["attachmentBytes", "documentBytes", "versionBytes", "draftFileBytes"] for x in result[k])
    return result

if __name__ == "__main__":
    result = compare(sys.argv[1], sys.argv[2])
    if len(sys.argv) > 3:
        with open(sys.argv[3], "w") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
    print(json.dumps(result, ensure_ascii=False))
