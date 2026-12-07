"""Replay raw Training Atlas native-file comparisons used in cold review 149."""
import json
import sys
from pathlib import Path

def decode(path):
    raw = Path(path).read_bytes()
    length = int.from_bytes(raw[22:26], "little")
    header = json.loads(raw[26:26 + length])
    cursor = 26 + length
    entries = []
    for metadata in header["entries"]:
        parts = []
        for chunk in metadata["chunks"]:
            cursor += 36
            parts.append(raw[cursor:cursor + chunk["byteLength"]])
            cursor += chunk["byteLength"]
        entries.append({"metadata": metadata, "bytes": b"".join(parts)})
    records = [json.loads(line) for e in entries
               if e["metadata"]["type"] == "records"
               for line in e["bytes"].splitlines() if line]
    return {"raw": raw, "header": header, "records": records, "entries": entries}

def differences(a, b, path="$"):
    if type(a) is not type(b):
        return [{"path": path, "a": a, "b": b}]
    if isinstance(a, dict):
        out = []
        for key in dict.fromkeys(list(a) + list(b)):
            if key not in a or key not in b:
                out.append({"path": path + "." + key,
                            "a": a.get(key, {"absent": True}),
                            "b": b.get(key, {"absent": True})})
            else:
                out += differences(a[key], b[key], path + "." + key)
        return out
    if isinstance(a, list):
        out = []
        if len(a) != len(b):
            out.append({"path": path + ".length", "a": len(a), "b": len(b)})
        for i, (x, y) in enumerate(zip(a, b)):
            out += differences(x, y, path + "[" + str(i) + "]")
        return out
    return [] if a == b else [{"path": path, "a": a, "b": b}]

def compare(a_path, b_path):
    a, b = decode(a_path), decode(b_path)
    return {"file_bytes_equal": a["raw"] == b["raw"],
            "header": differences(a["header"], b["header"]),
            "records": differences(a["records"], b["records"]),
            "media": [{"aId": x["metadata"]["id"], "bId": y["metadata"]["id"],
                       "metadataDifferences": differences(x["metadata"], y["metadata"]),
                       "bytesEqual": x["bytes"] == y["bytes"],
                       "aLength": len(x["bytes"]), "bLength": len(y["bytes"])}
                      for x, y in zip(a["entries"][1:], b["entries"][1:])]}

if __name__ == "__main__":
    print(json.dumps(compare(sys.argv[1], sys.argv[2]), ensure_ascii=False, indent=2))
