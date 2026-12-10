from pathlib import Path
import json, os, signal, subprocess, time
from datetime import datetime, timezone

ROOT = Path.cwd()
D = ROOT / "docs/reviews/v08/actual-cold-455"
E = ROOT / "evidence/v08/actual-cold-455"
PRIVATE = str(E / "private") + "/"
NOW = lambda: datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")

def read_processes():
    rows = {}
    for item in Path("/proc").iterdir():
        if not item.name.isdigit():
            continue
        try:
            pid = int(item.name)
            argv = (item / "cmdline").read_bytes().split(b"\0")
            argv = [x.decode("utf-8", "replace") for x in argv if x]
            env = (item / "environ").read_bytes().split(b"\0")
            env = [x.decode("utf-8", "replace") for x in env if x]
            status = (item / "status").read_text()
            fields = dict(line.split(":", 1) for line in status.splitlines() if ":" in line)
            reason = None
            if any(PRIVATE in x for x in argv + env):
                reason = "exact owned runtime path"
            elif "DISPLAY=:455" in env:
                reason = "owned display :455"
            elif argv and Path(argv[0]).name == "Xvfb" and ":455" in argv:
                reason = "owned Xvfb :455"
            elif any(x.endswith("/actual-cold-455/controller.mjs") or x == "docs/reviews/v08/actual-cold-455/controller.mjs" for x in argv):
                reason = "original owned controller"
            rows[pid] = {"pid": pid, "ppid": int(fields["PPid"].strip()),
                         "name": fields["Name"].strip(),
                         "state": fields["State"].strip().split()[0],
                         "ownedReason": reason}
        except (OSError, KeyError, ValueError):
            continue
    owned = {pid for pid, r in rows.items() if r["ownedReason"] and pid != os.getpid()}
    changed = True
    while changed:
        changed = False
        for pid, row in rows.items():
            if row["ppid"] in owned and pid not in owned and pid != os.getpid():
                owned.add(pid)
                row["ownedReason"] = "child of owned process"
                changed = True
    return rows, owned

def own_ports():
    result = subprocess.run(["ss", "-ltnp"], capture_output=True, text=True, check=True)
    selected = []
    for line in result.stdout.splitlines()[1:]:
        parts = line.split()
        if len(parts) > 3:
            try:
                port = int(parts[3].rsplit(":", 1)[1])
            except (ValueError, IndexError):
                continue
            if 30100 <= port <= 30119:
                selected.append({"port": port, "listener": line})
    return selected

rows, owned = read_processes()
before = [rows[pid] for pid in sorted(owned)]
ports_before = own_ports()
terminated = []
for pid in sorted(owned, reverse=True):
    if rows[pid]["state"] == "Z":
        continue
    try:
        os.kill(pid, signal.SIGTERM)
        terminated.append({"pid": pid, "signal": "SIGTERM"})
    except ProcessLookupError:
        pass
time.sleep(0.8)
rows2, owned2 = read_processes()
for pid in sorted(owned2, reverse=True):
    if rows2[pid]["state"] == "Z":
        continue
    try:
        os.kill(pid, signal.SIGKILL)
        terminated.append({"pid": pid, "signal": "SIGKILL"})
    except ProcessLookupError:
        pass
time.sleep(0.3)
rows3, owned3 = read_processes()
live_remaining = [rows3[pid] for pid in sorted(owned3) if rows3[pid]["state"] != "Z"]
ports_after = own_ports()
closure = {
    "at": NOW(), "taskId": "ff46a3072168471cbc4d7e2816cea382",
    "originalController": {"processId": "16f4e8a9f3c34b2bacf1d9709ff0c1c8",
        "status": "timed_out", "exitCode": -9, "cursor": 275198,
        "totalBytes": 275198, "hasMore": False},
    "cleanupScope": {"display": ":455", "ports": [30100, 30119],
        "privateRuntimeRoot": "evidence/v08/actual-cold-455/private"},
    "cleanupOsPid": os.getpid(), "ownedBefore": before, "signals": terminated,
    "ownedLiveRemaining": live_remaining, "portsBefore": ports_before,
    "portsAfter": ports_after, "closed": not live_remaining and not ports_after,
    "note": "Original lifetime timeout occurred after native work and full comparison completed. No replacement browser or controller was started. Raw trace finalization was not assumed."
}
(D / "CLOSURE.json").write_text(json.dumps(closure, indent=2, ensure_ascii=False) + "\n")

first = json.loads((D / "FIRST-RESPONSE.json").read_text())
verdict = {
    "reviewer": "actual-cold-455", "phase": "product-result", "sealedAt": NOW(),
    "firstResponseFile": "FIRST-RESPONSE.json", "firstResponseUnchanged": True,
    "firstImpressionScore": first["firstImpressionScore"], "postWorkOverallScore": 7.7,
    "dailyUseWillingness": "Yes — for daily strength-training plans, set logging and session notes.",
    "visuallyExceptional": False, "worldClassAtFirstGlance": False,
    "preservationPassed": json.loads((E / "67-preservation-result.json").read_text())["passed"],
    "findings": [
        {"id": "455-F01", "priority": "P2", "title": "Inactive Today prioritizes estimated 1RM above useful training history on a small screen"},
        {"id": "455-F02", "priority": "P3", "title": "Supporting dates and metadata are visibly small"},
        {"id": "455-F03", "priority": "P3", "title": "A high-volume day compresses ordinary chart variation"}],
    "productFilesChanged": 0, "firstFailuresPreserved": True,
    "provenanceFile": "CONTINUATION-PROVENANCE.md",
    "preservationResult": "evidence/v08/actual-cold-455/67-preservation-result.json"
}
(D / "PRODUCT-RESULT.json").write_text(json.dumps(verdict, indent=2, ensure_ascii=False) + "\n")
with (D / "FIRST-FAILURES.md").open("a") as f:
    f.write("\n## Controller lifetime closure\n\nAfter all native work and the complete preservation result were saved, the original controller reached its lifetime limit. Its durable status is timed_out, exit code -9, fully drained at 275198/275198 bytes. A later stdin request was rejected because the process had ended. The final JSON, public-copy preparation and owned-scope cleanup were completed by one short file/cleanup process; no browser or product test was restarted.\n")
with (D / "CONTINUATION-PROVENANCE.md").open("a") as f:
    f.write("\n## Final closure\n\nThe original controller timed out after native continuation and full-value comparison were complete. Its exit -9 and fully drained cursor 275198 are retained. One short process finalized the documents, redacted public copies and closed only the original :455 runtime scope. It opened no browser and performed no additional product test.\n")

secrets = []
for app in ["main", "active", "recipient"]:
    values = json.loads((E / "private" / app / "access-private.json").read_text())
    for key in ["accessCode", "sessionSecret"]:
        value = values.get(key)
        if isinstance(value, str) and value and value not in secrets:
            secrets.append(value)
redactions = []
raw_names = ["actions.ndjson", "main-launcher.log", "active-launcher.log", "recipient-launcher.log"]
public_names = []
for name in raw_names:
    raw = E / name
    text = raw.read_text()
    count = sum(text.count(secret) for secret in secrets)
    for secret in secrets:
        text = text.replace(secret, "[REDACTED_LOCAL_ACCESS_CREDENTIAL]")
    public = E / ("actions.public.ndjson" if name == "actions.ndjson" else name[:-4] + ".public.log")
    public.write_text(text)
    public_names.append(public.name)
    redactions.append({"source": str(raw.relative_to(ROOT)), "public": str(public.relative_to(ROOT)),
                       "credentialOccurrencesRedacted": count})
    if any(secret in text for secret in secrets):
        raise RuntimeError("A credential remained in a public copy")

handoff = """# Review 455 final handoff

## Sealed decision

- Overall after actual work: **7.7/10**; original first response remains **7.7/10**.
- Daily strength-training use: **yes**.
- Visually exceptional / world-class at first glance: **no**.
- Unresolved findings: inactive Today mobile hierarchy (P2), small secondary metadata (P3), dominant high-volume day compressing chart variation (P3).
- Product source changes: **0**.

## Complete work

Saturday plan saved as version 2. Separate active branch progressed from 3/5 to 5/5 recorded sets. Empty recipient restored the complete active workspace, appended a useful next-session note, finished the workout, reloaded and exported. Every original record ID is retained. All 21 attachment comparisons are direct byte-equal. The three legs retain respectively 408, 406 and 408 untouched rows in every field after exact owner remapping. Full draft values are retained, with the saved Saturday draft consumed into its new plan version.

Complete native outputs:
- ../../../../evidence/v08/actual-cold-455/natives/50-main-after-work.atlas — 410 records / 7 media / 10 drafts.
- ../../../../evidence/v08/actual-cold-455/natives/41-active-after-work.atlas — 409 / 7 / 11.
- ../../../../evidence/v08/actual-cold-455/natives/64-recipient-continued.atlas — 409 / 7 / 11.

## Closure and publication

Original controller 16f4e8a9f3c34b2bacf1d9709ff0c1c8: timed_out, exit -9; full drain 275198/275198 bytes, has_more=false. CLOSURE.json records the observed owned-process and port cleanup. No replacement controller, browser or product test was started.

Publish only the exact include paths in PUBLICATION-MANIFEST.json. PUBLIC-EXCLUSIONS.txt lists every excluded private path. Public action and launcher logs omit only exact generated access-code and session-secret values. Raw actions, raw launcher logs, private runtime profiles/databases and raw traces remain excluded.

PRODUCT-RESULT.md and PRODUCT-RESULT.json contain the sealed verdict. CONTINUATION-PROVENANCE.md records the incidental unrelated task-summary exposure; that metadata was not used in this verdict. FIRST-FAILURES.md retains all initial failures and the controller lifetime result.
"""
(D / "HANDOFF.md").write_text(handoff)

excluded = [E / name for name in raw_names]
excluded += [p for p in (E / "private").rglob("*") if p.is_file() or p.is_symlink()]
excluded += [p for p in E.glob("trace-*") if p.is_file() or p.is_symlink()]
excluded_rel = sorted({str(p.relative_to(ROOT)) for p in excluded})
(D / "PUBLIC-EXCLUSIONS.txt").write_text("\n".join(excluded_rel) + "\n")
include = []
for folder in [E / "frames", E / "inputs", E / "natives"]:
    include += [p for p in folder.rglob("*") if p.is_file() and not p.is_symlink()]
for name in ["65-full-preservation-first-pass.json", "66-full-value-preservation.json",
             "67-preservation-result.json", "xvfb.log"] + public_names:
    p = E / name
    if p.is_file():
        include.append(p)
include += [p for p in D.iterdir() if p.is_file() and p.name != "PUBLICATION-MANIFEST.json"]
manifest_path = D / "PUBLICATION-MANIFEST.json"
include.append(manifest_path)
manifest = {
    "at": NOW(), "policy": "Publish only these exact include paths. Do not recursively publish either review directory.",
    "include": sorted({str(p.relative_to(ROOT)) for p in include}),
    "exclude": excluded_rel,
    "excludedRoots": [{"path": "evidence/v08/actual-cold-455/private",
                       "reason": "Generated local credentials, authenticated profiles and runtime databases"}],
    "excludedFileRules": [{"pattern": "evidence/v08/actual-cold-455/trace-*",
                          "reason": "Raw authenticated browser traces"}],
    "publicCopies": redactions,
    "redactionMethod": "Replace exact accessCode and sessionSecret values only; preserve all other text.",
    "originalController": closure["originalController"],
    "ownedScopeClosed": closure["closed"]
}
manifest_path.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
print(json.dumps({
    "sealed": True, "score": verdict["postWorkOverallScore"], "preservationPassed": verdict["preservationPassed"],
    "closed": closure["closed"], "ownedBefore": before, "signals": terminated,
    "ownedLiveRemaining": live_remaining, "portsAfter": ports_after,
    "publicIncludedFiles": len(manifest["include"]), "explicitExcludedPaths": len(excluded_rel),
    "publicCopies": redactions, "originalController": closure["originalController"],
    "files": ["PRODUCT-RESULT.md", "PRODUCT-RESULT.json", "CLOSURE.json", "HANDOFF.md",
              "PUBLICATION-MANIFEST.json", "PUBLIC-EXCLUSIONS.txt"]
}, ensure_ascii=False))
if not closure["closed"]:
    raise SystemExit(2)
