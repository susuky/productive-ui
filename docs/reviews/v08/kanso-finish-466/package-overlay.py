"""Package the six authored source changes over the frozen Kanso461 source."""
from pathlib import Path
import argparse, difflib, json, zipfile
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("baseline")
parser.add_argument("candidate")
parser.add_argument("output")
args = parser.parse_args()
baseline, candidate, output = map(Path, (args.baseline, args.candidate, args.output))
excluded = {"node_modules", ".git", "dist"}
def files(root):
    return {p.relative_to(root).as_posix(): p.read_bytes() for p in root.rglob("*")
            if p.is_file() and not any(part in excluded for part in p.relative_to(root).parts)}
before, after = files(baseline), files(candidate)
added, removed = sorted(after.keys()-before.keys()), sorted(before.keys()-after.keys())
changed = sorted(name for name in before.keys() & after.keys() if before[name] != after[name])
expected = sorted(["src/App.tsx", "src/components/BlockEditor.tsx", "src/components/DocumentTags.tsx", "src/components/NoteFind.tsx", "src/components/NoteTasks.tsx", "src/visual-direction-444.css"])
if added or removed or changed != expected:
    raise RuntimeError(json.dumps({"added": added, "removed": removed, "changed": changed}))
output.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(output/"source-overlay.zip", "w", zipfile.ZIP_DEFLATED, compresslevel=6) as archive:
    for name in changed:
        archive.writestr(name, after[name])
patch = "".join("".join(difflib.unified_diff(before[name].decode().splitlines(keepends=True), after[name].decode().splitlines(keepends=True), fromfile="a/"+name, tofile="b/"+name)) for name in changed)
(output/"SOURCE-DELTA.patch").write_text(patch)
mapping = {"baseline": "Kanso461", "candidate": "Kanso466", "baselineFiles": len(before), "candidateFiles": len(after), "added": added, "removed": removed, "changed": [{"file": name, "beforeBytes": len(before[name]), "afterBytes": len(after[name])} for name in changed], "overlayBytes": (output/"source-overlay.zip").stat().st_size, "patchBytes": (output/"SOURCE-DELTA.patch").stat().st_size}
(output/"SOURCE-MAP.json").write_text(json.dumps(mapping, indent=2)+"\n")
print(json.dumps(mapping))
