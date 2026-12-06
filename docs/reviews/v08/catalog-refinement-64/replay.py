#!/usr/bin/env python3
"""Replay the recorded ordinary bookshop catalog queries against retained and current data."""
import argparse
import difflib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path.cwd()
EVIDENCE = ROOT / "evidence/v08/catalog-refinement-64"
BEFORE = EVIDENCE / "before/skills/productive-ui"
CURRENT = ROOT / "skills/productive-ui"
QUERIES = [
    ["bookshop"],
    ["bookstore"],
    ["editorial", "bookshop"],
    ["editorial"],
    ["ceramics", "warm", "shop"],
    ["bookshop", "zzzcatalog64"],
]

def run_queries(skill):
    rows = []
    for query in QUERIES:
        argv = [sys.executable, str(skill / "scripts/design-catalog.py"),
                "search", *query, "--kind", "style"]
        result = subprocess.run(argv, cwd=ROOT, text=True, capture_output=True)
        payload = json.loads(result.stdout) if result.returncode == 0 else None
        rows.append({
            "argv": argv, "exitCode": result.returncode,
            "stdout": result.stdout, "stderr": result.stderr, "payload": payload,
        })
    return rows

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--run-label", required=True)
    args = parser.parse_args()
    destination = EVIDENCE / args.run_label
    destination.mkdir(parents=True, exist_ok=False)
    report = {"startedAt": datetime.now(timezone.utc).isoformat(),
              "scope": "Ordinary bookshop intent in the existing Field Notes record",
              "before": run_queries(BEFORE), "after": run_queries(CURRENT)}
    before = {row["payload"]["query"]: row["payload"] for row in report["before"]}
    after = {row["payload"]["query"]: row["payload"] for row in report["after"]}
    ids = lambda payload: [row["id"] for row in payload["results"]]
    checks = {}
    checks["allCommandsExitZero"] = all(
        row["exitCode"] == 0 for side in ["before", "after"] for row in report[side])
    for query in ["bookshop", "bookstore"]:
        checks[query + "BeforeEmpty"] = ids(before[query]) == []
        checks[query + "AfterFieldNotes"] = (
            ids(after[query]) == ["field-notes"] and after[query]["unmatched_terms"] == [])
    checks["editorialBookshopBeforeGap"] = (
        ids(before["editorial bookshop"]) == ["field-notes", "signal-red"]
        and before["editorial bookshop"]["unmatched_terms"] == ["bookshop"])
    checks["editorialBookshopAfterComplete"] = (
        ids(after["editorial bookshop"]) == ["field-notes"]
        and after["editorial bookshop"]["results"][0]["matched_terms"] == ["bookshop", "editorial"]
        and after["editorial bookshop"]["unmatched_terms"] == [])
    checks["editorialControlOrderPreserved"] = (
        ids(before["editorial"]) == ids(after["editorial"])
        and before["editorial"]["unmatched_terms"] == after["editorial"]["unmatched_terms"])
    checks["ceramicsWarmShopControlUnchanged"] = before["ceramics warm shop"] == after["ceramics warm shop"]
    checks["unknownTermRemainsExplicit"] = (
        ids(after["bookshop zzzcatalog64"]) == ["field-notes"]
        and after["bookshop zzzcatalog64"]["unmatched_terms"] == ["zzzcatalog64"])
    old_text = (BEFORE / "data/design-catalog.json").read_text()
    new_text = (CURRENT / "data/design-catalog.json").read_text()
    old_entries = json.loads(old_text)["entries"]
    new_entries = json.loads(new_text)["entries"]
    report["styleCounts"] = {
        "before": sum(row["kind"] == "style" for row in old_entries),
        "after": sum(row["kind"] == "style" for row in new_entries),
    }
    report["checks"] = checks
    report["summary"] = [{
        "query": query,
        "beforeResults": ids(before[query]), "afterResults": ids(after[query]),
        "beforeUnmatched": before[query]["unmatched_terms"],
        "afterUnmatched": after[query]["unmatched_terms"],
    } for query in before]
    report["outcome"] = "passed" if all(checks.values()) else "failed"
    report["finishedAt"] = datetime.now(timezone.utc).isoformat()
    (destination / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    (destination / "source.diff").write_text("".join(difflib.unified_diff(
        old_text.splitlines(keepends=True), new_text.splitlines(keepends=True),
        fromfile="a/skills/productive-ui/data/design-catalog.json",
        tofile="b/skills/productive-ui/data/design-catalog.json")))
    print(json.dumps({"outcome": report["outcome"], "checks": checks,
                      "styleCounts": report["styleCounts"], "summary": report["summary"]}, ensure_ascii=False))
    if report["outcome"] != "passed":
        raise SystemExit(1)

if __name__ == "__main__":
    main()
