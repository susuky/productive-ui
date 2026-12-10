"""Archive captured upstream README text and keep original inspection paths usable."""
from pathlib import Path
import datetime
import json

root = Path.cwd()
review = root / "docs/reviews/v08/ordinary-cold-439"
record = json.loads((review / "SOURCES.json").read_text())
entries = [item for item in record["officialSources"] if item["path"] == "README.md"]
results = []
for item in entries:
    original = root / item["snapshot"]
    archive = original.with_name(original.name + ".txt")
    if archive.exists():
        raise SystemExit("Archive already exists: " + str(archive.relative_to(root)))
    size = original.stat().st_size
    original.rename(archive)
    original.write_text(
        "# Captured upstream README\n\n"
        "The complete source text observed by review 439 is preserved in "
        f"[{archive.name}]({archive.name}).\n\n"
        f"- Original source: [{item['repo']} README]({item['url']})\n"
        f"- Retrieved: {item['retrievedAt']}\n"
        f"- Original recorded path: `{item['snapshot']}`\n\n"
        "This locator preserves the original inspection path in SOURCES.json. "
        "The linked text file contains the complete captured README, including its original relative links.\n"
    )
    results.append({
        "recordedPath": item["snapshot"],
        "completeTextPath": archive.relative_to(root).as_posix(),
        "bytes": size,
        "sourceURL": item["url"],
        "retrievedAt": item["retrievedAt"],
        "method": "Renamed the original full text to .md.txt; original .md path now links to it."
    })
output = root / "evidence/v08/release-checks/current-refinements-456/01-captured-source-paths.json"
output.write_text(json.dumps({"observedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(), "archives": results}, indent=2) + "\n")
print(json.dumps({"archivedReadmes": len(results), "bytes": sum(item["bytes"] for item in results), "record": output.relative_to(root).as_posix()}))
