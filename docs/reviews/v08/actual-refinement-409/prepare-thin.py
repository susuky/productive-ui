from pathlib import Path
import shutil, json, subprocess
root = Path("/home/nvidia/ping/productive-ui")
base = root / ".artifacts/skill-cold-400/candidate/source"
work = root / ".artifacts/actual-refinement-409"
source = work / "source"
candidate = root / "docs/reviews/v08/actual-refinement-409/candidate"
evidence = root / "evidence/v08/actual-refinement-409"
for folder in (work, source, evidence, evidence / "screens", evidence / "natives"):
    folder.mkdir(parents=True, exist_ok=True)
overrides = ["server/store.mjs", "server/graph-view.mjs", "src/writer-controls.css", "src/components/GraphLinkForm.tsx"]
def link_tree(start, dest):
    dest.mkdir(parents=True, exist_ok=True)
    for item in start.iterdir():
        out = dest / item.name
        if item.is_dir():
            link_tree(item, out)
        elif not out.exists() and not out.is_symlink():
            out.symlink_to(item.absolute())
for item in base.iterdir():
    if item.name in {".git", "AGENTS.md", "dist", ".vite-cache"} or item.name.startswith(".env"):
        continue
    out = source / item.name
    if item.name == "src":
        link_tree(item, out)
    elif item.name == "server":
        if not out.exists():
            shutil.copytree(item, out)
    elif item.name == "vite.config.ts":
        out.write_text(item.read_text().replace("/home/nvidia/ping/productive-ui/.artifacts/skill-cold-400/vite-cache", "/home/nvidia/ping/productive-ui/.artifacts/actual-refinement-409/vite-cache"))
    elif not out.exists() and not out.is_symlink():
        out.symlink_to(item.absolute())
for relative in overrides:
    target = source / relative
    if target.is_symlink():
        target.unlink()
    shutil.copyfile(candidate / relative, target)
patch = []
for relative in overrides:
    result = subprocess.run(["diff", "-u", "--label", "before400/" + relative, "--label", "after409/" + relative, str(base / relative), str(source / relative)], capture_output=True, text=True)
    if result.returncode not in (0, 1):
        raise RuntimeError(result.stderr)
    patch.append(result.stdout)
(root / "docs/reviews/v08/actual-refinement-409/source.patch").write_text("".join(patch))
record = {"base": str(base), "source": str(source), "overrides": [{"path": p, "bytes": (source / p).stat().st_size, "equals_prepared": (source / p).read_bytes() == (candidate / p).read_bytes()} for p in overrides], "native_input": "evidence/v08/kanso-cold-403/natives/08-recipient-b-final-output.zip", "input_bytes": (root / "evidence/v08/kanso-cold-403/natives/08-recipient-b-final-output.zip").stat().st_size, "server_copy_note": "Server modules are ordinary isolated files so relative imports use this candidate. Other unchanged source/dependencies are read-only links."}
(evidence / "01-preparation.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
print(json.dumps(record, ensure_ascii=False))
