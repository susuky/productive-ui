#!/usr/bin/env python3
"""Assemble the final cross-run comparison from complete native observations."""
from pathlib import Path
import json
E = Path(__file__).resolve().parent
BEFORE_RUN = "47607570495"
AFTER_RUN = "47609406095"
NAMES = ["60-sealed-original-open", "63-sealed-original-saved", "64-sealed-original-relaunch",
         "65-sealed-original-home", "70-sealed-draft-recovered", "71-sealed-draft-saved", "72-sealed-draft-relaunch"]
ORDER_NAMES = ["50-ordinary-date-order", "52-same-day-order", "53-same-day-relaunch",
               "55-newer-date-order", "58-restored-date-order", "65-sealed-original-home"]
def read(path):
    return json.loads(path.read_text())
results, documents, summaries = {}, {}, {}
for variant, run in [("before", BEFORE_RUN), ("after", AFTER_RUN)]:
    results[variant] = read(E / "runs" / run / variant / "full-native-comparison.json")
    documents[variant] = read(E / "runs" / run / variant / "complete-native-documents.json")
    summaries[variant] = read(E / "runs" / run / "comparison-summary.json")["variants"][variant]
    assert results[variant]["test_exit_code"] == 0 and results[variant]["journey_complete"]
cross = [{"snapshot": name, "complete_before": documents["before"][name],
          "complete_after": documents["after"][name],
          "entire_native_document_equal": documents["before"][name] == documents["after"][name]}
         for name in NAMES]
orders = {}
for variant in ["before", "after"]:
    rows = []
    for name in ORDER_NAMES:
        doc = documents[variant][name]
        records = {v["id"]: v for v in doc["visits"]}
        visible = sorted(results[variant]["chronology_geometry"][name]["visitRows"], key=lambda v: v["y"])
        rows.append({"snapshot": name,
                     "complete_saved_visits": doc["visits"],
                     "saved_visit_id_order": [v["id"] for v in doc["visits"]],
                     "visible_visit_order": [{**r, "full_native_visit": records[r["id"].removeprefix("visit-row-")]} for r in visible]})
    orders[variant] = rows
def note_frame(result, name):
    return next(f for f in result["form_geometry"][name]["fields"] if f["id"] == "note-field")
form = {}
for name in ["44-largest-editor-form", "45-largest-editor-keyboard"]:
    before, after = (note_frame(results[v], name) for v in ["before", "after"])
    form[name] = {"complete_before_geometry": results["before"]["form_geometry"][name],
                  "complete_after_geometry": results["after"]["form_geometry"][name],
                  "before_note_height_points": before["height"],
                  "after_note_height_points": after["height"],
                  "note_height_gain_points": after["height"] - before["height"],
                  "note_height_gain_percent": 100 * (after["height"] / before["height"] - 1)}
paragraphs = []
after_paragraphs = {p["screen"]: p for p in results["after"]["paragraph_measurements"]}
for before in results["before"]["paragraph_measurements"]:
    after = after_paragraphs[before["screen"]]
    paragraphs.append({"screen": before["screen"], "complete_before_measurement": before,
                       "complete_after_measurement": after,
                       "same_visible_line_top_distances": before["line_top_distances_points"] == after["line_top_distances_points"]})
final = {
    "before_run": BEFORE_RUN, "after_run": AFTER_RUN,
    "before_ci": "https://github.com/susuky/productive-ui/actions/runs/" + BEFORE_RUN + "/job/145949579251",
    "after_ci": "https://github.com/susuky/productive-ui/actions/runs/" + AFTER_RUN + "/job/145955382581",
    "frozen_tested_app_revision": "7448ec272babd0c17f96f9b51a94189e369115f0",
    "source_before_revision": "6381df470528043050962150be770a3fd299763a",
    "source_after_revision": "5b64f56f7c4e862852f7c0826658925a5039c0b4",
    "original_review_revision": "f0bac20985dd36b1994e7db45f9a5cafca05e3ea",
    "original_score_unchanged": 92,
    "full_native_summaries": summaries,
    "exact_original_cross_run_documents": cross,
    "all_seven_complete_native_documents_equal": all(r["entire_native_document_equal"] for r in cross),
    "form_measurements": form,
    "paragraph_before_after": paragraphs,
    "chronology_native_observations": orders,
    "source_comparison": read(E / "source-comparison.json"),
}
(E / "final-native-comparison.json").write_text(json.dumps(final,ensure_ascii=False,indent=2) + "\n")
print(json.dumps({"before_run": BEFORE_RUN, "after_run": AFTER_RUN,
                  "complete_native_documents_compared": len(cross),
                  "all_seven_complete_native_documents_equal": final["all_seven_complete_native_documents_equal"],
                  "form": {k: {a:b for a,b in v.items() if not a.startswith("complete")} for k,v in form.items()},
                  "paragraphs": [{"screen":p["screen"],"same_visible_line_top_distances":p["same_visible_line_top_distances"]} for p in paragraphs]},
                 ensure_ascii=False, indent=2))

# Retain concise host observations next to the full raw logs.
host_observations = {}
for variant, run in [("before", BEFORE_RUN), ("after", AFTER_RUN)]:
    raw = E / "runs" / run / variant
    events = [json.loads(line) for line in (raw / "host-events.jsonl").read_text().splitlines() if line.strip()]
    host_observations[variant] = {
        "simulator_id": (raw / "simulator-id.txt").read_text().strip(),
        "text_size_commands_and_readbacks": [e for e in events if e.get("kind") == "actual-ios-text-size"],
        "network_probes": [{"utc":e["utc"],"mode":e["mode"],"probe_exit_code":e["probe"]["exit_code"],
                           "owned_rules":e.get("rules",{}).get("stdout")} for e in events if e.get("kind") == "network-observation"],
        "cleanup_log": (raw / "cleanup.log").read_text(),
        "native_test_result_lines": [line for line in (raw / "test.log").read_text().splitlines()
                                    if "testJourney' passed" in line or "Executed 1 test" in line or "** TEST EXECUTE" in line],
    }
final["host_observations"] = host_observations
(E / "final-native-comparison.json").write_text(json.dumps(final,ensure_ascii=False,indent=2) + "\n")
docroot = E.parents[2] / "docs/reviews/v08/native-refinement-40"
lines = ["# Complete original native records — before and after", "",
         "These values are read from the actual native documents after opening, editing and saving the exact sealed original records. Every field below is complete. All observation states and complete documents are retained in final-native-comparison.json and each run's full-native-comparison.json.", ""]
record_sets = {}
for variant in ["before","after"]:
    records = {}
    for visit in documents[variant]["63-sealed-original-saved"]["visits"]:
        records[visit["id"]] = ("exhibition",None,{k:v for k,v in visit.items() if k!="works"})
        for work in visit["works"]:
            records[work["id"]] = ("artwork",visit["id"],work)
    record_sets[variant] = records
for record_id,(kind,parent,before) in record_sets["before"].items():
    after = record_sets["after"][record_id][2]
    lines += ["## " + before["title"], "", "| Identity | Before | After |", "|---|---|---|",
              "| Kind | " + kind + " | " + kind + " |",
              "| ID | " + record_id + " | " + after["id"] + " |",
              "| Parent exhibition | " + str(parent) + " | " + str(record_sets["after"][record_id][1]) + " |", ""]
    for field in before:
        if field=="id": continue
        lines += ["### " + field, "", "**Before**", "", "```text", str(before[field]), "```", "",
                  "**After**", "", "```text", str(after[field]), "```", "",
                  "Exact complete value equal: " + str(before[field]==after[field]) + ".", ""]
lines += ["## Exact draft recovery and save", "",
          "The original draft is restored as the complete native document, resumed through the native action and saved under the same work and parent IDs.", ""]
for variant in ["before","after"]:
    result = results[variant]
    draft = next(r for r in result["draft_to_saved_work"] if r["before_snapshot"]=="70-sealed-draft-recovered")
    lines += ["### " + variant.capitalize(), "", "```json",json.dumps(draft,ensure_ascii=False,indent=2),"```",""]
(docroot / "complete-original-records.md").write_text("\n".join(lines))
