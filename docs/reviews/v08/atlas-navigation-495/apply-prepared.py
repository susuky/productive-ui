#!/usr/bin/env python3
"""Apply the Atlas 495 recipe to a fresh copy of the frozen Atlas 492 source."""
import json
import sys
from pathlib import Path

destination = Path(sys.argv[1])
recipe = json.loads(Path(__file__).with_name("PREPARED.json").read_text(encoding="utf-8"))
updates = []
for item in recipe["files"]:
    target = destination / item["path"]
    content = target.read_text(encoding="utf-8")
    for replacement in item["replacements"]:
        actual = content.count(replacement["before"])
        if actual != replacement["count"]:
            raise ValueError(f"{item['path']}: expected {replacement['count']} matching owner text, found {actual}")
        content = content.replace(replacement["before"], replacement["after"], replacement["count"])
    content += item.get("append", "")
    updates.append((target, content))
for target, content in updates:
    target.write_text(content, encoding="utf-8")
print(json.dumps({"candidate": recipe["candidate"], "baseline": recipe["baseline"], "files": len(updates)}))
