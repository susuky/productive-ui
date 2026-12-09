"""Check the distributable skill and relative documentation links."""
from pathlib import Path
from html.parser import HTMLParser
import re
import sys
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
errors = []
archived_errors = []
skill = ROOT / "skills/productive-ui/SKILL.md"
if not skill.exists():
    errors.append("Missing skills/productive-ui/SKILL.md")
else:
    text = skill.read_text()
    if not text.startswith("---\n") or not re.search(r"^name: productive-ui$", text, re.M):
        errors.append("Invalid skill name/frontmatter")
    if not re.search(r"^description: .+", text, re.M):
        errors.append("Missing skill description")
    if len(text.splitlines()) > 500:
        errors.append("Keep SKILL.md under 500 lines")
    for name in ["typography", "color", "layout", "interaction", "motion", "design-systems",
                 "platforms", "charts", "diagrams", "accessibility", "review", "measure", "evaluation",
                 "art-direction", "refinement", "frontend-engineering", "quality-frontier"]:
        if not (skill.parent / f"references/{name}.md").exists():
            errors.append(f"Missing reference: {name}")
    if "TODO" in text:
        errors.append("Unfinished skill placeholder")

def check_link(source, target):
    parts = urlsplit(target)
    if parts.scheme or parts.netloc or not parts.path or target.startswith("#"):
        return
    path = (source.parent / unquote(parts.path)).resolve()
    if not path.exists():
        message = f"{source.relative_to(ROOT)}: broken link {target}"
        # Benchmark submissions, detached source snapshots and captured HTML are frozen evidence.
        # Keep reporting their broken links; maintained product/skill links remain fatal.
        relative = source.relative_to(ROOT).as_posix()
        frozen_home_source = bool(re.match(r"docs/reviews/v08/release-checks/home-\d+/source-(?:before|after)/", relative))
        if relative.startswith(("docs/arena/candidates/", "docs/reviews/v08/blind-queue/",
                                "docs/reviews/v08/polish-cold-10/provenance/",
                                "docs/reviews/v08/ordinary-final-cold-11/source-current-",
                                "docs/reviews/v08/ordinary-final-cold-11/competitor-",
                                "docs/reviews/v08/daily-final-cold-11/input-skill/",
                                "docs/reviews/v08/ordinary-final-cold-13/references/alternatives/",
                                "docs/reviews/v08/novice-product-cold-345/phase2/official-sources/")) or frozen_home_source:
            archived_errors.append(message)
        else:
            errors.append(message)

for path in [*ROOT.glob("*.md"), *ROOT.glob("docs/**/*.md"), *ROOT.glob("skills/**/*.md")]:
    for target in re.findall(r"!?\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)", path.read_text()):
        check_link(path, target)

class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path = path
    def handle_starttag(self, tag, attrs):
        for key, value in attrs:
            if key in {"href", "src"} and value:
                check_link(self.path, value)

for path in ROOT.glob("docs/**/*.html"):
    Links(path).feed(path.read_text())

if errors:
    print("\n".join(errors))
    sys.exit(1)
print("Skill structure and maintained local links passed.")
if archived_errors:
    print(f"Retained {len(archived_errors)} broken links in frozen submissions and captured responses:")
    print("\n".join(archived_errors))
