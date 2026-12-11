import json
import pathlib
import sys

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 apply-prepared.py ISOLATED_ATLAS500_SOURCE")
source = pathlib.Path(sys.argv[1]).resolve()
recipe = json.loads(pathlib.Path(__file__).with_name("PREPARED.json").read_text())
for item in recipe["files"]:
    owner = source / item["path"]
    text = owner.read_text()
    for change in item["replacements"]:
        if text.count(change["before"]) != change["count"]:
            raise SystemExit("Unexpected replacement count: " + item["path"])
        text = text.replace(change["before"], change["after"], change["count"])
    text += item.get("append", "")
    owner.write_text(text)
print(json.dumps({"candidate": 503, "baseline": 500, "owners": [x["path"] for x in recipe["files"]]}))
