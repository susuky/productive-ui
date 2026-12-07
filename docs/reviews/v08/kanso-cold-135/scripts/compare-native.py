#!/usr/bin/env python3
"""Compare complete native Kanso exports. No normalization and no hashes."""
import argparse
import difflib
import json
from pathlib import Path
from zipfile import ZipFile

def rawdiff(a, b, path="$"):
    out = []
    if type(a) is not type(b):
        return [{"path": path, "kind": "type_or_value", "a": a, "b": b}]
    if isinstance(a, dict):
        for key in sorted(set(a) | set(b)):
            p = path + "." + key
            if key not in a:
                out.append({"path": p, "kind": "added", "b": b[key]})
            elif key not in b:
                out.append({"path": p, "kind": "removed", "a": a[key]})
            else:
                out.extend(rawdiff(a[key], b[key], p))
    elif isinstance(a, list):
        for i in range(max(len(a), len(b))):
            p = path + "[" + str(i) + "]"
            if i >= len(a):
                out.append({"path": p, "kind": "added", "b": b[i]})
            elif i >= len(b):
                out.append({"path": p, "kind": "removed", "a": a[i]})
            else:
                out.extend(rawdiff(a[i], b[i], p))
    elif a != b:
        out.append({"path": path, "kind": "changed", "a": a, "b": b})
    return out

def compare(source, target, fixtures=None):
    with ZipFile(source) as a, ZipFile(target) as b:
        ma = json.loads(a.read("workspace.json"))
        mb = json.loads(b.read("workspace.json"))
        an, bn = set(a.namelist()), set(b.namelist())
        entries, markdown = [], []
        for name in sorted(an | bn):
            aa = a.read(name) if name in an else None
            bb = b.read(name) if name in bn else None
            entries.append({
                "path": name,
                "a_bytes": len(aa) if aa is not None else None,
                "b_bytes": len(bb) if bb is not None else None,
                "byte_equal": aa == bb,
            })
            if name.endswith(".md") and aa != bb:
                at = aa.decode("utf-8") if aa is not None else None
                bt = bb.decode("utf-8") if bb is not None else None
                markdown.append({
                    "path": name, "a_full_text": at, "b_full_text": bt,
                    "unified_diff": list(difflib.unified_diff(
                        (at or "").splitlines(True), (bt or "").splitlines(True),
                        fromfile=str(source) + "/" + name,
                        tofile=str(target) + "/" + name)),
                })
        na = {n["id"]: n for n in ma["notes"]}
        nb = {n["id"]: n for n in mb["notes"]}
        notes = [{
            "note_id": nid,
            "all_raw_field_differences": rawdiff(na.get(nid), nb.get(nid)),
        } for nid in sorted(set(na) | set(nb))]
        aa = {n["id"]: n for n in ma["attachments"]}
        ab = {n["id"]: n for n in mb["attachments"]}
        attachments = []
        for aid in sorted(set(aa) | set(ab)):
            x, y = aa.get(aid), ab.get(aid)
            row = {
                "attachment_id": aid,
                "all_raw_field_differences": rawdiff(x, y),
            }
            if x is not None and y is not None:
                ap, bp = "attachments/" + x["path"], "attachments/" + y["path"]
                av, bv = a.read(ap), b.read(bp)
                row.update({
                    "a_archive_path": ap, "b_archive_path": bp,
                    "a_bytes": len(av), "b_bytes": len(bv),
                    "mapped_bytes_equal": av == bv,
                })
                if fixtures is not None:
                    original = (Path(fixtures) / x["name"]).read_bytes()
                    row.update({
                        "a_equals_original_fixture_bytes": av == original,
                        "b_equals_original_fixture_bytes": bv == original,
                    })
            attachments.append(row)
        return {
            "source_archive": str(source), "target_archive": str(target),
            "raw_manifest_differences": rawdiff(ma, mb),
            "all_archive_entry_byte_comparisons": entries,
            "all_note_field_comparisons": notes,
            "native_attachment_path_mapping": attachments,
            "full_markdown_differences": markdown,
        }

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("target", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--fixtures", type=Path)
    args = parser.parse_args()
    result = compare(args.source, args.target, args.fixtures)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, indent=2))
    print(json.dumps({
        "output": str(args.output),
        "raw_manifest_differences": len(result["raw_manifest_differences"]),
        "raw_different_archive_entries": sum(
            not row["byte_equal"]
            for row in result["all_archive_entry_byte_comparisons"]),
    }))
