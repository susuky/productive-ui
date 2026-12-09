#!/usr/bin/env python3
"""Compare complete native exports using direct values and bytes; no derived fingerprints."""
import sys, json, zipfile, pathlib
before_path, after_path, output_path = sys.argv[1:4]
expected_append_ids = set(sys.argv[4:])
a_zip, b_zip = zipfile.ZipFile(before_path), zipfile.ZipFile(after_path)
a, b = json.loads(a_zip.read("workspace.json")), json.loads(b_zip.read("workspace.json"))
result = {"before": before_path, "after": after_path, "method": "Direct JSON values and attachment/version/draft file bytes",
          "counts": {}, "collections": {}, "notes": [], "files": [], "other": {}, "failures": []}
for key in a:
    if isinstance(a[key], list):
        result["counts"][key] = {"before": len(a[key]), "after": len(b.get(key, []))}
def indexed(value):
    return {str(x.get("id", x.get("key"))): x for x in value}
def all_blocks(blocks):
    for block in blocks:
        yield block
        yield from all_blocks(block.get("children", []))
for key in ["workspaces","notebooks","links","aliases","notionImports","versions","graphDismissals","htmlAssets","captureDrafts"]:
    av, bv = a.get(key, []), b.get(key, [])
    missing = [x for x in av if x not in bv]
    result["collections"][key] = {"originalValuesRetained": not missing, "missingOrChanged": missing, "added": len(bv)-len(av)}
    if missing: result["failures"].append(key + ": original values changed or missing")
bn = indexed(b["notes"])
for note in a["notes"]:
    target = bn.get(note["id"])
    if target is None:
        result["failures"].append("note missing: " + note["id"]); continue
    fields = [k for k in note if note[k] != target.get(k)]
    old_blocks = list(all_blocks(note.get("content", {}).get("blocks", [])))
    new_blocks = {x["id"]: x for x in all_blocks(target.get("content", {}).get("blocks", []))}
    altered = [x["id"] for x in old_blocks if new_blocks.get(x["id"]) != x]
    record = {"id":note["id"], "title":note["title"], "changedFields":fields,
              "originalBlockCount":len(old_blocks), "missingOrChangedOriginalBlocks":altered}
    result["notes"].append(record)
    if altered: result["failures"].append("native blocks changed: "+note["id"])
    expected_excerpt_growth = note["id"] in expected_append_ids and "content" in fields and str(target.get("excerpt","")).startswith(str(note.get("excerpt","")))
    record["expectedExcerptGrowth"] = expected_excerpt_growth
    if any(x not in ["content","updated_at","list_updated_at"] and not (x == "excerpt" and expected_excerpt_growth) for x in fields):
        result["failures"].append("note metadata changed: "+note["id"])
    if "content" in fields and not old_blocks:
        result["failures"].append("non-block note content changed: "+note["id"])
def archive_attachment(z, path):
    for name in [path, "attachments/"+path]:
        if name in z.namelist(): return z.read(name)
    matches = [n for n in z.namelist() if n.endswith("/"+path)]
    if len(matches) == 1: return z.read(matches[0])
    raise ValueError("Attachment file unresolved: "+path)
ba = indexed(b["attachments"])
for attachment in a["attachments"]:
    target = ba.get(attachment["id"])
    if not target:
        result["failures"].append("attachment missing: "+attachment["id"]); continue
    metadata_equal = {k:v for k,v in attachment.items() if k!="path"} == {k:v for k,v in target.items() if k!="path"}
    byte_equal = archive_attachment(a_zip, attachment["path"]) == archive_attachment(b_zip, target["path"])
    result["files"].append({"kind":"attachment","id":attachment["id"],"name":attachment["name"],"metadataEqual":metadata_equal,"bytesEqual":byte_equal})
    if not (metadata_equal and byte_equal): result["failures"].append("attachment changed: "+attachment["id"])
for name in a_zip.namelist():
    if name.startswith(("versions/","capture-drafts/")):
        equal = name in b_zip.namelist() and a_zip.read(name)==b_zip.read(name)
        result["files"].append({"kind":name.split("/")[0],"name":name,"bytesEqual":equal})
        if not equal: result["failures"].append("original binary missing or changed: "+name)
covered = set(result["counts"]) | {"exported_at","sourceOrigins"}
for key in a:
    if key not in covered:
        equal = a[key] == b.get(key)
        result["other"][key] = {"equal":equal}
        if not equal: result["failures"].append("workspace value changed: "+key)
result["originalsRetained"] = not result["failures"]
pathlib.Path(output_path).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"counts":result["counts"],"changedNotes":[n for n in result["notes"] if n["changedFields"]],"fileComparisons":len(result["files"]),"originalsRetained":result["originalsRetained"],"failures":result["failures"]},ensure_ascii=False))
sys.exit(0 if result["originalsRetained"] else 1)
