#!/usr/bin/env python3
"""Compare complete UI-created native records across an in-place app upgrade."""
import json, pathlib, re, shutil, sys

raw = pathlib.Path(sys.argv[1])
public = pathlib.Path(sys.argv[2])
inputs = json.loads(pathlib.Path(sys.argv[3]).read_text())
public.mkdir(parents=True, exist_ok=True)

def work_values(key):
    work = inputs[key]["work"]
    return {"title": work["title"], "artist": work["artist"],
            "note": work["medium"] + "\n\n" + work["body"]}

def field_comparison(expected, actual):
    return {"expected": expected, "actual": actual, "exact": expected == actual}

cases = []
for stage in ["before", "after", "after-largest"]:
    log = raw / stage / "test.log"
    if not log.exists():
        continue
    for line in log.read_text().splitlines():
        match = re.search(r"Test Case '-\[([^ ]+) ([^]]+)\]' (passed|failed) \(([\d.]+) seconds\)\.", line)
        if match:
            cases.append({"stage": stage, "class": match[1], "method": match[2],
                          "result": match[3], "seconds": float(match[4]), "raw_line": line})
(public / "test-case-outcomes.json").write_text(json.dumps(cases, ensure_ascii=False, indent=2) + "\n")

baseline_path = raw / "before/data-snapshots/before-created/Documents/afterlight.json"
if not baseline_path.exists():
    result = {"status": "No native saved-record snapshot was produced.", "baseline_observed": False,
              "all_saved_values_exact": None, "comparisons": []}
    (public / "complete-record-comparison.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"baseline_observed": False, "case_count": len(cases)}))
    sys.exit(0)

baseline = json.loads(baseline_path.read_text())
baseline_visit = baseline["visits"][0]
parent_id = baseline_visit["id"]
work_ids = {}
for key in ["visit", "second"]:
    target = next(work for work in baseline_visit["works"] if work["title"] == inputs[key]["work"]["title"])
    work_ids[key] = target["id"]

expected_parent = {"title": inputs["visit"]["title"], "venue": inputs["visit"]["venue"],
                   "note": inputs["visit"]["body"], "date": baseline_visit["date"]}
comparisons = []
for stage in ["before", "after", "after-largest"]:
    directory = raw / stage / "data-snapshots"
    if not directory.exists():
        continue
    edited_saved_observed = (raw / "after/data-snapshots/after-edited-saved/Documents/afterlight.json").exists()
    for file in sorted(directory.glob("*/Documents/afterlight.json")):
        name = file.parents[1].name
        after_edit = (name.startswith("after-edited") or name == "after-other-work-readback"
                      or stage == "after-largest" or (name == "end-after" and edited_saved_observed))
        data = json.loads(file.read_text())
        output = public / "data" / stage / name / "afterlight.json"
        output.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(file, output)
        visit = next((v for v in data["visits"] if v["id"] == parent_id), None)
        actual_parent = {key: visit.get(key) for key in expected_parent} if visit else None
        works = []
        for role, original_id in work_ids.items():
            expected = work_values("edited" if role == "second" and after_edit else role)
            work = next((work for work in visit["works"] if work["id"] == original_id), None) if visit else None
            actual = {key: work.get(key) for key in expected} if work else None
            works.append({"role": role, "expected_id": original_id, "actual_id": work["id"] if work else None,
                          "same_id": bool(work and work["id"] == original_id),
                          "expected_parent_id": parent_id, "actual_parent_id": visit["id"] if visit and work else None,
                          "same_parent_relation": bool(visit and work and visit["id"] == parent_id),
                          **field_comparison(expected, actual)})
        routes = []
        for item in data.get("path", []):
            if "visit" in item:
                valid = item["visit"]["_0"] == parent_id
            elif "work" in item:
                valid = item["work"]["visit"] == parent_id and item["work"]["work"] in work_ids.values()
            else:
                valid = False
            routes.append({"actual_route": item, "relation_valid": valid})
        drafts = []
        for draft in data.get("drafts", []):
            expected = work_values("edited") if draft["id"] == work_ids["second"] else None
            expected_draft = ({"title": expected["title"], "place": expected["artist"], "note": expected["note"]}
                              if expected else None)
            actual = {key: draft.get(key) for key in ["title", "place", "note"]}
            drafts.append({"id": draft["id"], "parent_id": draft.get("visitID"),
                           "full_draft": draft, **field_comparison(expected_draft, actual)})
        count_exact = len(data["visits"]) == 1 and visit is not None and len(visit["works"]) == 2
        comparisons.append({
            "stage": stage, "snapshot": name, "expected_second_work": "edited" if after_edit else "original",
            "snapshot_path": str(output).split("/worktree/")[-1],
            "visit_count": len(data["visits"]), "work_count": len(visit["works"]) if visit else None,
            "record_counts_exact": count_exact,
            "exhibition": {"expected_id": parent_id, "actual_id": visit["id"] if visit else None,
                          "same_id": bool(visit and visit["id"] == parent_id),
                          **field_comparison(expected_parent, actual_parent)},
            "works": works, "navigation": routes, "saved_query": data.get("query"), "drafts": drafts
        })
all_saved = all(row["record_counts_exact"] and row["exhibition"]["same_id"] and row["exhibition"]["exact"]
                and all(work["same_id"] and work["same_parent_relation"] and work["exact"] for work in row["works"])
                and all(route["relation_valid"] for route in row["navigation"])
                for row in comparisons)
result = {
    "method": "Read-only exact full-value comparison of UI-created Documents/afterlight.json snapshots. IDs come from the before-created snapshot. No snapshots are used to seed app state.",
    "baseline_observed": True, "baseline_exhibition_id": parent_id, "baseline_work_ids": work_ids,
    "all_saved_values_exact": all_saved, "comparisons": comparisons,
    "original_input_lengths": {"visit_title": len(inputs["visit"]["title"]), "visit_venue": len(inputs["visit"]["venue"]),
                              "visit_body": len(inputs["visit"]["body"]),
                              "first_work_note": len(work_values("visit")["note"]),
                              "second_work_note": len(work_values("second")["note"]),
                              "edited_second_work_note": len(work_values("edited")["note"])}
}
(public / "complete-record-comparison.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"snapshots": len(comparisons), "all_saved_values_exact": all_saved,
                  "parent_id": parent_id, "work_ids": work_ids, "case_count": len(cases),
                  "incomplete_drafts": sum(not draft["exact"] for row in comparisons for draft in row["drafts"])}, ensure_ascii=False, indent=2))
sys.exit(0 if all_saved else 1)
