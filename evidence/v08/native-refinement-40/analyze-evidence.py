#!/usr/bin/env python3
"""Compare complete native records and raw screenshot geometry for refinement 40."""
from pathlib import Path
import argparse, datetime, json, re, shutil, statistics
from PIL import Image

E = Path(__file__).resolve().parent
DOC = E.parents[2] / "docs/reviews/v08/native-refinement-40"
# Repository evidence/v08/name -> repository root is parents[2].
INPUTS = json.loads((E / "inputs.json").read_text())
ORIGINAL_FINAL = json.loads((E / "original-final.json").read_text())
ORIGINAL_DRAFT = json.loads((E / "original-draft.json").read_text())
EPOCH = datetime.datetime(2001, 1, 1, tzinfo=datetime.timezone.utc)

def write_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n")

def attachment_copies(raw, destination):
    manifest_path = raw / "attachments/manifest.json"
    if not manifest_path.exists():
        return []
    manifest = json.loads(manifest_path.read_text())
    mapping = []
    used = set()
    for test in manifest:
        for row in test.get("attachments", []):
            human = row.get("suggestedHumanReadableName", row["exportedFileName"])
            name = re.sub(r"_\d+_[0-9A-Fa-f-]{36}(?=\.[^.]+$)", "", human)
            src = raw / "attachments" / row["exportedFileName"]
            if not src.exists():
                continue
            if name.endswith("-geometry.txt"):
                name = name[:-4] + ".json"
            target = destination / name
            destination.mkdir(parents=True, exist_ok=True)
            if name in used:
                target = destination / (target.stem + "-" + row["exportedFileName"])
            used.add(name)
            shutil.copy2(src, target)
            mapping.append({**row, "readable_file": target.name})
    write_json(destination / "mapping.json", mapping)
    return mapping

def calendar_day(value):
    return (EPOCH + datetime.timedelta(seconds=value)).date().isoformat()

def canonical_work(title):
    for row in INPUTS["artworks"]:
        if row["title"] == title:
            return {"title": row["title"], "artist": row["artist"], "note": row["thought"]}
    row = INPUTS["accessibility"]
    if title == row["title"]:
        return {"title": row["title"], "artist": row["artist"], "note": row["thought"]}
    row = INPUTS["interruption"]
    if title == row["title"]:
        return {"title": row["title"], "artist": "", "note": row["text"] + "\n\n" + row["continued"]}
    raise ValueError("Unexpected native artwork: " + title)

def records(doc):
    result = []
    for visit in doc["visits"]:
        result.append(("exhibition", None, visit))
        for work in visit["works"]:
            result.append(("artwork", visit["id"], work))
    return result

def compare_documents(documents):
    field_rows, identity_rows, draft_rows = [], [], []
    first_ids = {}
    for name, doc in documents.items():
        fixture = name.startswith(("60-", "63-", "64-", "65-", "70-", "71-", "72-")) or name == "end-review"
        for kind, parent, actual in records(doc):
            if kind == "exhibition":
                source = next(v for v in INPUTS["exhibitions"] if v["title"] == actual["title"])
                expected = {"title": source["title"], "venue": source["venue"], "note": source["thought"]}
                expected_day = source["date"]
                if name.startswith(("52-", "53-", "55-")):
                    expected_day = "2026-12-06"
                    if name.startswith("55-") and source is INPUTS["exhibitions"][0]:
                        expected_day = "2026-12-07"
                date_detail = {"expected_calendar_date": expected_day, "native_date_value": actual["date"],
                               "actual_calendar_date": calendar_day(actual["date"]),
                               "date_equal": expected_day == calendar_day(actual["date"])}
            else:
                expected = canonical_work(actual["title"])
                date_detail = {}
            observed = {key: actual[key] for key in expected}
            field_rows.append({"snapshot": name, "kind": kind, "native_id": actual["id"],
                               "parent_exhibition_id": parent, "full_expected_fields": expected,
                               "full_actual_fields": observed, "fields_equal": expected == observed, **date_detail})
            if not fixture:
                key = (kind, actual["title"])
                first_ids.setdefault(key, (actual["id"], parent))
                identity_rows.append({"snapshot": name, "kind": kind, "title": actual["title"],
                    "expected_id": first_ids[key][0], "actual_id": actual["id"],
                    "expected_parent": first_ids[key][1], "actual_parent": parent,
                    "identity_equal": first_ids[key] == (actual["id"], parent)})
        for actual in doc["drafts"]:
            expected = canonical_work(actual["title"])
            observed = {"title": actual["title"], "artist": actual["place"], "note": actual["note"]}
            draft_rows.append({"snapshot": name, "native_id": actual["id"], "parent_exhibition_id": actual["visitID"],
                "complete_native_draft": actual, "full_expected_fields": expected,
                "full_actual_fields": observed, "fields_equal": expected == observed})
    return field_rows, identity_rows, draft_rows

def continuity(documents):
    pairs = [
        ("03-before-interruption", "03b-recovered-draft"),
        ("04-offline-saved", "05-offline-relaunch"),
        ("07-largest-saved", "08-final-relaunch"),
        ("52-same-day-order", "53-same-day-relaunch"),
        ("63-sealed-original-saved", "64-sealed-original-relaunch"),
        ("71-sealed-draft-saved", "72-sealed-draft-relaunch"),
    ]
    return [{"before": a, "after": b, "entire_native_document_equal": documents[a] == documents[b],
             "complete_before": documents[a], "complete_after": documents[b]} for a, b in pairs
            if a in documents and b in documents]

def exact_originals(documents):
    rows = []
    for name in ["60-sealed-original-open", "63-sealed-original-saved",
                 "64-sealed-original-relaunch", "65-sealed-original-home"]:
        if name in documents:
            doc = documents[name]
            rows.append({"snapshot": name, "complete_expected_visits": ORIGINAL_FINAL["visits"],
                "complete_actual_visits": doc["visits"], "all_original_visits_works_ids_dates_fields_equal":
                doc["visits"] == ORIGINAL_FINAL["visits"], "drafts_equal": doc["drafts"] == ORIGINAL_FINAL["drafts"],
                "actual_navigation_path": doc["path"], "actual_query": doc["query"]})
    return rows

def draft_identity(documents):
    rows = []
    for before, saved in [("03-before-interruption", "04-offline-saved"),
                          ("70-sealed-draft-recovered", "71-sealed-draft-saved")]:
        if before not in documents or saved not in documents:
            continue
        draft = documents[before]["drafts"][0]
        parent = next(v for v in documents[saved]["visits"] if v["id"] == draft["visitID"])
        actual = next(w for w in parent["works"] if w["id"] == draft["id"])
        expected = {"id": draft["id"], "title": draft["title"], "artist": draft["place"], "note": draft["note"]}
        rows.append({"before_snapshot": before, "saved_snapshot": saved, "complete_native_draft": draft,
            "full_expected_saved_work": expected, "full_actual_saved_work": actual,
            "parent_id": parent["id"], "work_and_identity_equal": expected == actual})
    return rows

def screen_geometry(screens, name):
    p = screens / (name + "-geometry.json")
    return json.loads(p.read_text()) if p.exists() else None

def measure_paragraph(screens, name):
    geo = screen_geometry(screens, name)
    if not geo:
        return None
    active_id = "note-field" if any(f["id"] == "note-field" and f.get("hittable") for f in geo["fields"]) else "record-note"
    field = next((f for f in geo["fields"] if f["id"] == active_id), None)
    if not field:
        return None
    image = Image.open(screens / (name + ".png")).convert("RGB")
    scale = image.width / geo["screen"]["width"]
    pixels = image.load()
    bands = []
    for y in range(max(0, round(field["y"] * scale)), min(image.height, round((field["y"] + field["height"]) * scale))):
        count = sum(1 for x in range(max(0, round(field["x"] * scale)),
            min(image.width, round((field["x"] + field["width"]) * scale)))
            if pixels[x, y][0] < 100 and pixels[x, y][1] < 110 and pixels[x, y][2] < 110)
        if count > 3:
            if not bands or y - bands[-1][-1] > 3:
                bands.append([y])
            else:
                bands[-1].append(y)
    tops = [b[0] for b in bands]
    distances = [(b-a)/scale for a, b in zip(tops, tops[1:])]
    return {"screen": name, "image_pixels": list(image.size), "native_geometry": geo,
        "ink_row_bands_pixels": [[b[0], b[-1]] for b in bands], "line_top_distances_points": distances,
        "ordinary_line_top_distance_median_points": statistics.median(distances) if distances else None,
        "largest_line_top_distance_points": max(distances) if distances else None,
        "largest_to_median_ratio": max(distances) / statistics.median(distances) if distances else None}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("run_id")
    parser.add_argument("raw_root", type=Path)
    args = parser.parse_args()
    run = E / "runs" / args.run_id
    all_docs, all_results, screen_roots = {}, {}, {}
    for variant in ["before", "after"]:
        candidates = [p for p in args.raw_root.iterdir() if p.is_dir() and ("-" + variant + "-") in p.name]
        if not candidates:
            continue
        raw = candidates[0]
        retained = run / variant
        retained.mkdir(parents=True, exist_ok=True)
        for p in raw.iterdir():
            if p.name == "Review.xcresult":
                continue
            dest = retained / p.name
            if p.is_dir():
                shutil.copytree(p, dest, dirs_exist_ok=True)
            else:
                shutil.copy2(p, dest)
        screens = DOC / "screens" / args.run_id / variant
        attachment_copies(retained, screens)
        screen_roots[variant] = screens
        documents = {p.parent.parent.name: json.loads(p.read_text())
            for p in sorted((retained / "data-snapshots").glob("*/Documents/afterlight.json"))}
        all_docs[variant] = documents
        fields, ids, drafts = compare_documents(documents)
        result = {
            "variant": variant, "run_id": args.run_id,
            "test_exit_code": int((retained / "test-exit-code.txt").read_text()) if (retained / "test-exit-code.txt").exists() else None,
            "journey_complete": all(n in documents for n in ["01-first-complete-records", "02-two-complete-records", "03-before-interruption", "03b-recovered-draft", "05-offline-relaunch", "31-exhibition-memory", "32-work-memory", "33-multilingual-artist", "06-normal-final", "08-final-relaunch", "53-same-day-relaunch", "58-restored-date-order", "65-sealed-original-home", "72-sealed-draft-relaunch"]),
            "full_original_inputs": INPUTS, "native_snapshot_names": list(documents),
            "field_comparisons": fields, "native_identity_comparisons": ids, "draft_comparisons": drafts,
            "complete_document_continuity": continuity(documents),
            "exact_sealed_original_records": exact_originals(documents),
            "draft_to_saved_work": draft_identity(documents),
            "sealed_recovered_draft_document_equal": documents.get("70-sealed-draft-recovered") == ORIGINAL_DRAFT,
            "sealed_recovered_draft_complete_expected": ORIGINAL_DRAFT,
            "sealed_recovered_draft_complete_actual": documents.get("70-sealed-draft-recovered"),
            "paragraph_measurements": [v for name in ["22-offline-draft-recovered", "24-offline-saved-relaunch", "61-sealed-original-reader", "62-sealed-original-editor", "70-sealed-draft-recovered",
                "64-sealed-original-relaunch", "71-sealed-draft-saved", "72-sealed-draft-relaunch"]
                if (v := measure_paragraph(screens, name))],
            "form_geometry": {name: screen_geometry(screens, name) for name in
                ["44-largest-editor-form", "45-largest-editor-keyboard"]},
            "chronology_geometry": {name: screen_geometry(screens, name) for name in
                ["50-ordinary-date-order", "52-same-day-order", "53-same-day-relaunch",
                 "55-newer-date-order", "58-restored-date-order", "65-sealed-original-home"]},
        }
        all_results[variant] = result
        write_json(retained / "full-native-comparison.json", result)
        write_json(retained / "complete-native-documents.json", documents)
    cross = []
    if len(all_docs) == 2:
        for name in ["60-sealed-original-open", "63-sealed-original-saved", "64-sealed-original-relaunch",
                     "65-sealed-original-home", "70-sealed-draft-recovered", "71-sealed-draft-saved", "72-sealed-draft-relaunch"]:
            if name in all_docs["before"] and name in all_docs["after"]:
                before, after = all_docs["before"][name], all_docs["after"][name]
                cross.append({"snapshot": name, "complete_before": before, "complete_after": after,
                              "entire_native_document_equal": before == after})
    summary = {"run_id": args.run_id,
        "measurement_method": "Raw native screenshots and XCTest element frames. Text ink rows use R<100, G<110, B<110 with >3 ink pixels per row; merge rows separated by <=3 px. Distances are visible line-top spacing, not typographic baselines.",
        "variants": {}, "exact_original_cross_variant_documents": cross}
    for variant, result in all_results.items():
        summary["variants"][variant] = {
            "test_exit_code": result["test_exit_code"], "journey_complete": result["journey_complete"],
            "field_comparisons": len(result["field_comparisons"]),
            "all_complete_fields_equal": bool(result["field_comparisons"]) and all(r["fields_equal"] and r.get("date_equal", True) for r in result["field_comparisons"]),
            "identity_comparisons": len(result["native_identity_comparisons"]),
            "all_identities_equal": bool(result["native_identity_comparisons"]) and all(r["identity_equal"] for r in result["native_identity_comparisons"]),
            "all_draft_fields_equal": bool(result["draft_comparisons"]) and all(r["fields_equal"] for r in result["draft_comparisons"]),
            "complete_document_continuity_count": len(result["complete_document_continuity"]),
            "all_complete_document_continuities_equal": bool(result["complete_document_continuity"]) and all(r["entire_native_document_equal"] for r in result["complete_document_continuity"]),
            "exact_sealed_original_records_equal": bool(result["exact_sealed_original_records"]) and all(r["all_original_visits_works_ids_dates_fields_equal"] and r["drafts_equal"] for r in result["exact_sealed_original_records"]),
            "sealed_recovered_draft_document_equal": result["sealed_recovered_draft_document_equal"],
            "draft_to_saved_work_equal": bool(result["draft_to_saved_work"]) and all(r["work_and_identity_equal"] for r in result["draft_to_saved_work"]),
            "paragraph_measurements": result["paragraph_measurements"],
            "form_geometry": result["form_geometry"],
            "chronology_geometry": result["chronology_geometry"],
        }
    write_json(run / "comparison-summary.json", summary)
    print(json.dumps({variant: {k: v for k, v in data.items() if not k.endswith("geometry") and k != "paragraph_measurements"}
        for variant, data in summary["variants"].items()}, ensure_ascii=False, indent=2))
    print("Exact-original cross-variant complete documents:", len(cross), bool(cross) and all(v["entire_native_document_equal"] for v in cross))

if __name__ == "__main__":
    main()
