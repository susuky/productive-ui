"""Keep complete 445 replacement inputs as text archives with working locators."""
from pathlib import Path
import datetime
import json
import os

root = Path.cwd()
base = root / "docs/reviews/v08/skill-refinement-445"
replacement = base / "replacements"
files = [
    "SKILL.md",
    "references/platforms.md",
    "references/source-auditing.md",
    "references/accessibility.md",
    "references/measure.md",
    "references/frontend-engineering.md",
    "references/interaction.md",
]
records = []
for relative in files:
    original = replacement / relative
    archive = original.with_name(original.name + ".txt")
    if archive.exists():
        raise SystemExit("Archive already exists: " + str(archive.relative_to(root)))
    size = original.stat().st_size
    original.rename(archive)
    candidate = Path(os.path.relpath(base / "candidate" / relative, original.parent)).as_posix()
    original.write_text(
        "# Original Skill 445 replacement\n\n"
        "The full original replacement text is preserved in "
        f"[{archive.name}]({archive.name}). "
        f"The reviewed complete package retains [{relative}]({candidate}).\n\n"
        "Use the replacement directory's restore-replacements.py command to copy the "
        "complete original replacement values over a fresh 429 package.\n"
    )
    records.append({"relativePath": relative, "recordedPath": original.relative_to(root).as_posix(), "completeTextPath": archive.relative_to(root).as_posix(), "bytes": size})
restore = '''"""Copy the seven complete original 445 replacement values to a chosen package."""
from pathlib import Path
import sys

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 restore-replacements.py DESTINATION_PACKAGE")
source = Path(__file__).resolve().parent
destination = Path(sys.argv[1])
files = ''' + repr(files) + '''
for relative in files:
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes((source / (relative + ".txt")).read_bytes())
print("Restored seven complete Skill 445 replacement files to " + str(destination))
'''
(replacement / "restore-replacements.py").write_text(restore)
readme = (
    "# Original Skill 445 replacement files\n\n"
    "The seven complete inputs originally supplied by the author are preserved as "
    ".md.txt files. Each original .md path is an archive locator. The reviewed "
    "60-file [candidate](../candidate/) remains unchanged.\n\n"
    "From the Productive UI repository root, copy frozen 429 to a new package directory, "
    "then restore the original replacement values:\n\n"
    "~~~sh\n"
    "cp -a docs/reviews/v08/skill-refinement-429/candidate /tmp/productive-ui-445-original\n"
    "python3 docs/reviews/v08/skill-refinement-445/replacements/restore-replacements.py /tmp/productive-ui-445-original\n"
    "~~~\n\n"
    "The command writes only the seven named files into the chosen destination. "
    "The remaining 429 package files keep their original values. The exact source-only "
    "review 450 points to the complete candidate directory.\n\n"
    "## Complete archived inputs\n\n"
)
for relative in files:
    readme += "- [" + relative + "](" + relative + ".txt)\n"
(replacement / "README.md").write_text(readme)
manifest = base / "MANIFEST.md"
original = manifest.read_text()
old = 'cp -a "$R/replacements/." "$A/candidate/"'
new = 'python3 "$R/replacements/restore-replacements.py" "$A/candidate"'
if original.count(old) != 1:
    raise SystemExit("Expected original reconstruction command is not unique")
archive = base / "MANIFEST.md.txt"
if archive.exists():
    raise SystemExit("Original manifest archive already exists")
manifest.rename(archive)
updated = original.replace(old, new)
updated += (
    "\n## Publication archive locations — 456\n\n"
    "The complete original [manifest text](MANIFEST.md.txt) and each original replacement "
    "are retained verbatim. Replacement .md paths now locate the complete .md.txt inputs; "
    "the reconstruction command above reads those original values. "
    "[Replacement instructions](replacements/README.md). The 60-file candidate evaluated "
    "by source review 450 remains unchanged.\n"
)
manifest.write_text(updated)
result = {
    "observedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "archives": records,
    "originalManifest": archive.relative_to(root).as_posix(),
    "reconstruction": (replacement / "restore-replacements.py").relative_to(root).as_posix(),
    "candidate445Modified": False,
    "sealed450Modified": False,
}
output = root / "evidence/v08/release-checks/current-refinements-456/02-original-overlay-paths.json"
output.write_text(json.dumps(result, indent=2) + "\n")
print(json.dumps({"archivedReplacements": len(records), "bytes": sum(item["bytes"] for item in records), "record": output.relative_to(root).as_posix()}))
