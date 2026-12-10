"""Run the queued release-456 archive replay after an execution slot is released."""
from pathlib import Path
from urllib.parse import unquote, urlsplit
import datetime
import json
import re
import shutil
import subprocess
import sys
import time

root = Path.cwd()
review = root / "docs/reviews/v08/release-checks/current-refinements-456"
evidence = root / "evidence/v08/release-checks/current-refinements-456"
artifacts = root / ".artifacts/current-refinements-456"
usage = shutil.disk_usage(root)
used = 100 * (usage.total - usage.free) / usage.total
if used >= 80:
    raise SystemExit("Disk usage reaches 80 percent: " + str(used))

for operation in json.loads((review / "PREPARED-LOCAL-EDITS.json").read_text())["edits"]:
    target = root / operation["path"]
    text = target.read_text()
    if text.count(operation["old_text"]) != 1:
        raise SystemExit("Expected local text is not unique: " + operation["path"])
    target.write_text(text.replace(operation["old_text"], operation["new_text"], 1))

def run(command, log_name):
    started = time.monotonic()
    with (evidence / log_name).open("xb") as log:
        completed = subprocess.run(command, cwd=root, stdout=log, stderr=subprocess.STDOUT)
    return {
        "command": command,
        "exitCode": completed.returncode,
        "milliseconds": round((time.monotonic() - started) * 1000),
        "log": (evidence / log_name).relative_to(root).as_posix(),
    }

destination = artifacts / "reconstructed-445"
shutil.copytree(root / "docs/reviews/v08/skill-refinement-429/candidate", destination)
restore = run(
    ["python3", "docs/reviews/v08/skill-refinement-445/replacements/restore-replacements.py", str(destination)],
    "03-original-445-reconstruction.log",
)
expected = root / "docs/reviews/v08/skill-refinement-445/candidate"
expected_files = {p.relative_to(expected).as_posix(): p for p in expected.rglob("*") if p.is_file()}
actual_files = {p.relative_to(destination).as_posix(): p for p in destination.rglob("*") if p.is_file()}
comparisons = [
    {
        "path": relative,
        "bytes": expected_files[relative].stat().st_size,
        "completeValuesEqual": relative in actual_files and expected_files[relative].read_bytes() == actual_files[relative].read_bytes(),
    }
    for relative in sorted(expected_files)
]
reconstruction = {
    "observedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "baseline": "docs/reviews/v08/skill-refinement-429/candidate",
    "replacements": "docs/reviews/v08/skill-refinement-445/replacements",
    "reviewedCandidate": "docs/reviews/v08/skill-refinement-445/candidate",
    "destination": destination.relative_to(root).as_posix(),
    "command": restore,
    "expectedFileCount": len(expected_files),
    "actualFileCount": len(actual_files),
    "missing": sorted(set(expected_files) - set(actual_files)),
    "extra": sorted(set(actual_files) - set(expected_files)),
    "files": comparisons,
}
reconstruction["passed"] = restore["exitCode"] == 0 and not reconstruction["missing"] and not reconstruction["extra"] and all(item["completeValuesEqual"] for item in comparisons)
(evidence / "03-original-445-reconstruction.json").write_text(json.dumps(reconstruction, indent=2) + "\n")

check = run(["python3", "scripts/check.py"], "04-project-check.log")
check.update({"observedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(), "diskUsedPercent": round(used, 3)})
(evidence / "04-project-check.json").write_text(json.dumps(check, indent=2) + "\n")

readme = review / "README.md"
old = "The archive replay and final project check run after an execution slot is released. Public text, shipping Skill and final product case data have not been applied by this preparation."
new = (
    "Archive replay returned exit " + str(restore["exitCode"]) + ": "
    + str(len(comparisons)) + " complete files compared with the reviewed candidate 445; "
    + str(sum(item["completeValuesEqual"] for item in comparisons)) + " equal, "
    + str(len(reconstruction["missing"])) + " missing and " + str(len(reconstruction["extra"])) + " extra. "
    + "The project check replay returned exit " + str(check["exitCode"]) + " in "
    + str(check["milliseconds"]) + " ms. Public text, shipping Skill and final product case data "
    + "have not been applied by this preparation."
)
text = readme.read_text()
if text.count(old) != 1:
    raise SystemExit("Expected preflight status sentence is not unique")
readme.write_text(text.replace(old, new, 1))

scope_path = review / "SCOPED-FILES.json"
scope = json.loads(scope_path.read_text())
generated = [
    "evidence/v08/release-checks/current-refinements-456/03-original-445-reconstruction.log",
    "evidence/v08/release-checks/current-refinements-456/03-original-445-reconstruction.json",
    "evidence/v08/release-checks/current-refinements-456/04-project-check.log",
    "evidence/v08/release-checks/current-refinements-456/04-project-check.json",
    "evidence/v08/release-checks/current-refinements-456/04-scope-link-coverage.json",
]
scope["files"] = sorted(set(scope["files"] + generated))
scope["executionReplay"] = {"reconstructionPassed": reconstruction["passed"], "projectCheckExitCode": check["exitCode"]}
scope_path.write_text(json.dumps(scope, indent=2) + "\n")

tracked = set(subprocess.check_output(["git", "ls-files", "-z"], cwd=root).decode().split("\0"))
publishable = tracked | set(scope["files"])
links, missing, outside = [], [], []
prefixes = [
    "https://github.com/susuky/productive-ui/blob/main/",
    "https://github.com/susuky/productive-ui/tree/main/",
    "https://raw.githubusercontent.com/susuky/productive-ui/main/",
]
for relative in scope["files"]:
    document = root / relative
    if document.suffix != ".md":
        continue
    for value in re.findall(r"!?\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)", document.read_text()):
        parts = urlsplit(value)
        repository_path = next((unquote(value[len(prefix):].split("#", 1)[0].split("?", 1)[0]) for prefix in prefixes if value.startswith(prefix)), None)
        if repository_path is not None:
            target = root / repository_path
        elif parts.scheme or parts.netloc or not parts.path:
            continue
        else:
            target = document.parent / unquote(parts.path)
        target = target.resolve()
        try:
            target_relative = target.relative_to(root).as_posix()
        except ValueError:
            outside.append({"document": relative, "link": value, "target": str(target), "reason": "outside repository"})
            continue
        if not target.exists():
            missing.append({"document": relative, "link": value, "target": target_relative})
            continue
        candidates = [target] if target.is_file() else [p for p in target.rglob("*") if p.is_file()]
        unpublished = [p.relative_to(root).as_posix() for p in candidates if p.relative_to(root).as_posix() not in publishable]
        if unpublished:
            outside.append({"document": relative, "link": value, "target": target_relative, "unlisted": unpublished})
        links.append({"document": relative, "link": value, "target": target_relative, "included": not unpublished})
coverage = {
    "observedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    "method": "Resolve links in the explicitly selected Markdown files against tracked files and the exact release list.",
    "links": links, "missing": missing, "outsideScope": outside,
    "passed": not missing and not outside,
    "kanso442CompleteCompanions": [p for p in scope["files"] if p.startswith("evidence/v08/kanso-cold-442/comparison-")],
}
(evidence / "04-scope-link-coverage.json").write_text(json.dumps(coverage, indent=2) + "\n")
print(json.dumps({
    "reconstructionPassed": reconstruction["passed"],
    "reconstructedFiles": len(comparisons),
    "projectCheck": check,
    "scopeFiles": len(scope["files"]),
    "linkedTargets": len(links),
    "missingTargets": missing,
    "outsideScope": outside,
    "kanso442ComparisonFiles": len(coverage["kanso442CompleteCompanions"]),
}))
sys.exit(0 if reconstruction["passed"] and check["exitCode"] == 0 and coverage["passed"] else 1)
