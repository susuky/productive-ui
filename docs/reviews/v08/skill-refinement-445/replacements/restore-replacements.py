"""Copy the seven complete original 445 replacement values to a chosen package."""
from pathlib import Path
import sys

if len(sys.argv) != 2:
    raise SystemExit("Usage: python3 restore-replacements.py DESTINATION_PACKAGE")
source = Path(__file__).resolve().parent
destination = Path(sys.argv[1])
files = ['SKILL.md', 'references/platforms.md', 'references/source-auditing.md', 'references/accessibility.md', 'references/measure.md', 'references/frontend-engineering.md', 'references/interaction.md']
for relative in files:
    target = destination / relative
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes((source / (relative + ".txt")).read_bytes())
print("Restored seven complete Skill 445 replacement files to " + str(destination))
