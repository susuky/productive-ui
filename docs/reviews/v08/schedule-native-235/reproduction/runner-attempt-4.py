#!/usr/bin/env python3
"""Replay the source -> native editor input -> recalculated source schedule journey."""
import argparse
from fractions import Fraction
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
ORIGINAL_EVIDENCE = ROOT / "evidence/v08/schedule-native-235"
EVIDENCE = ORIGINAL_EVIDENCE / "attempt-4"
READER = ROOT / "skills/productive-ui/scripts/read-diagram.py"
FIELDS = ("ES", "EF", "LS", "LF", "TF")
OWNED_STYLE = {"html", "strokeColor", "strokeWidth", "dashed"}
OWNED_PROPERTIES = {"duration", "unit", "scheduleTitle", "critical", *FIELDS}
commands = []


def decimal_string(value):
    value = Fraction(value)
    denominator = value.denominator
    twos = fives = 0
    while denominator % 2 == 0:
        denominator //= 2
        twos += 1
    while denominator % 5 == 0:
        denominator //= 5
        fives += 1
    if denominator != 1:
        return str(value)
    scale = max(twos, fives)
    integer = abs(value.numerator) * 2 ** (scale - twos) * 5 ** (scale - fives)
    digits = str(integer).rjust(scale + 1, "0")
    text = digits if scale == 0 else (digits[:-scale] + "." + digits[-scale:]).rstrip("0").rstrip(".")
    return ("-" if value < 0 else "") + text


def read_source(path):
    root = ET.parse(path).getroot()
    page = next(page for page in root.findall("diagram") if page.get("id") == "schedule")
    model = page.find("mxGraphModel")
    records = {}
    for owner in model.find("root"):
        cell = owner if owner.tag == "mxCell" else owner.find("mxCell")
        if cell is None or not (cell.get("vertex") == "1" or cell.get("edge") == "1"):
            continue
        identifier = cell.get("id") or owner.get("id")
        attrs = {**cell.attrib, **owner.attrib}
        geometry = cell.find("mxGeometry")
        def geometry_record(node):
            if node is None:
                return None
            numeric = {"x", "y", "width", "height", "dx", "dy"}
            attributes = {key: decimal_string(Fraction(value)) if key in numeric else value
                          for key, value in node.attrib.items() if key != "as"}
            if node.tag == "mxGeometry":
                for key in ("x", "y", "width", "height"):
                    attributes.setdefault(key, "0")
                attributes.setdefault("relative", "0")
            return {"tag": node.tag, "attributes": attributes,
                    "children": [geometry_record(child) for child in node]}
        records[identifier] = {
            "id": identifier, "vertex": cell.get("vertex") == "1", "edge": cell.get("edge") == "1",
            "parent": cell.get("parent"), "source": cell.get("source"), "target": cell.get("target"),
            "label": owner.get("label", cell.get("value", "")),
            "properties": {key: value for key, value in attrs.items()
                           if key not in {"id", "label", "value", "style", "vertex", "edge", "parent", "source", "target"}},
            "style": dict(item.split("=", 1) if "=" in item else (item, "")
                          for item in cell.get("style", "").split(";") if item),
            "geometry": geometry_record(geometry),
        }
    return root, model, records


def independent_expected(path):
    """Enumerate all source-to-sink paths with rational arithmetic, independently of CPM passes."""
    root, model, records = read_source(path)
    durations = {identifier: Fraction(record["properties"]["duration"])
                 for identifier, record in records.items()
                 if record["vertex"] and "duration" in record["properties"]}
    outgoing = {identifier: [] for identifier in durations}
    incoming = {identifier: [] for identifier in durations}
    edges = {}
    for identifier, record in records.items():
        if record["edge"] and record["source"] in durations:
            assert record["target"] in durations
            outgoing[record["source"]].append(record["target"])
            incoming[record["target"]].append(record["source"])
            edges[identifier] = (record["source"], record["target"])
    paths = []
    def visit(route):
        if not outgoing[route[-1]]:
            paths.append(route)
        for child in outgoing[route[-1]]:
            assert child not in route, "Independent path enumeration found a cycle"
            visit(route + [child])
    for identifier in durations:
        if not incoming[identifier]:
            visit([identifier])
    start = Fraction(model.get("scheduleStart", "0"))
    totals = [sum(durations[identifier] for identifier in route) for route in paths]
    duration = max(totals)
    expected = {}
    for identifier in durations:
        containing = [route for route in paths if identifier in route]
        longest_prefix = max(sum(durations[item] for item in route[:route.index(identifier)])
                             for route in containing)
        longest_suffix = max(sum(durations[item] for item in route[route.index(identifier):])
                             for route in containing)
        es = start + longest_prefix
        ls = start + duration - longest_suffix
        expected[identifier] = {key: decimal_string(value) for key, value in
                                {"duration": durations[identifier], "ES": es, "EF": es + durations[identifier],
                                 "LS": ls, "LF": ls + durations[identifier], "TF": ls - es}.items()}
    critical_paths = [route for route, total in zip(paths, totals) if total == duration]
    critical_pairs = {pair for route in critical_paths for pair in zip(route, route[1:])}
    return {
        "method": "Independent exhaustive source-to-sink path enumeration with Fraction arithmetic",
        "start": decimal_string(start), "finish": decimal_string(start + duration),
        "duration": decimal_string(duration), "all_paths": paths,
        "path_durations": [decimal_string(total) for total in totals],
        "critical_paths": critical_paths, "activities": expected,
        "critical_edges": [identifier for identifier, pair in edges.items() if pair in critical_pairs],
    }


def preserve(before_path, after_path, duration_changes=None):
    before_root, before_model, before = read_source(before_path)
    after_root, after_model, after = read_source(after_path)
    assert set(before) == set(after), "Native record IDs changed"
    assert before_root.attrib == after_root.attrib, "Document metadata changed"
    for key, value in before_model.attrib.items():
        if key not in {"scheduleStart", "scheduleUnit", "scheduleFinish"}:
            assert after_model.get(key) == value, ("page metadata", key)
    old_notes = next(page for page in before_root.findall("diagram") if page.get("id") == "notes")
    new_notes = next(page for page in after_root.findall("diagram") if page.get("id") == "notes")
    def tree(element):
        return (element.tag, dict(element.attrib), (element.text or "").strip(),
                [tree(child) for child in element])
    assert tree(old_notes) == tree(new_notes), "Unselected page changed"
    for identifier, original in before.items():
        actual = after[identifier]
        for field in ("parent", "source", "target", "vertex", "edge", "geometry"):
            assert actual[field] == original[field], (identifier, field, original[field], actual[field])
        previous = {key: value for key, value in original["style"].items() if key not in OWNED_STYLE}
        current = {key: value for key, value in actual["style"].items() if key not in OWNED_STYLE}
        assert previous == current, (identifier, "unrelated style")
        previous = {key: value for key, value in original["properties"].items() if key not in OWNED_PROPERTIES}
        current = {key: value for key, value in actual["properties"].items() if key not in OWNED_PROPERTIES}
        assert previous == current, (identifier, "unrelated properties", previous, current)
        if original["edge"]:
            assert actual["label"] == original["label"], (identifier, "dependency label")
        if "duration" in original["properties"]:
            expected_duration = (duration_changes or {}).get(identifier, original["properties"]["duration"])
            assert Fraction(actual["properties"]["duration"]) == Fraction(expected_duration), (identifier, "duration")
    return {"ids": sorted(before), "node_count": sum(r["vertex"] for r in before.values()),
            "edge_count": sum(r["edge"] for r in before.values()), "geometry": "preserved",
            "unrelated_styles": "preserved", "custom_properties": "preserved",
            "unselected_page": "preserved", "document_metadata": "preserved"}


def verify_calculation(input_path, output_path, report_path):
    expected = independent_expected(input_path)
    report = json.loads(report_path.read_text())
    _, _, native = read_source(output_path)
    for key in ("start", "finish", "duration"):
        assert Fraction(report[key]) == Fraction(expected[key]), key
    assert {tuple(path) for path in report["critical_paths"]} == {tuple(path) for path in expected["critical_paths"]}
    activities = {activity["id"]: activity for activity in report["activities"]}
    assert set(activities) == set(expected["activities"])
    for identifier, values in expected["activities"].items():
        for field in ("duration", *FIELDS):
            assert Fraction(activities[identifier][field]) == Fraction(values[field]), (identifier, field)
            assert Fraction(native[identifier]["properties"][field]) == Fraction(values[field]), (identifier, "native", field)
            if field in FIELDS:
                pattern = r"\b" + field + r"\s+" + re.escape(values[field]) + r"(?=\s|$)"
                assert re.search(pattern, native[identifier]["label"]), (identifier, "visible", field)
        critical = values["TF"] == "0"
        assert activities[identifier]["critical"] == critical
        assert native[identifier]["properties"]["critical"] == str(critical).lower()
        assert native[identifier]["style"]["dashed"] == ("0" if critical else "1")
        assert ("Critical" in native[identifier]["label"]) == critical
    observed_edges = [edge["id"] for edge in report["dependencies"] if edge["critical"]]
    assert set(observed_edges) == set(expected["critical_edges"])
    for edge in report["dependencies"]:
        assert native[edge["id"]]["properties"]["critical"] == str(edge["critical"]).lower()
    return expected


def run(command, expected_codes=(0,)):
    completed = subprocess.run([str(arg) for arg in command], cwd=ROOT, text=True, capture_output=True,
                               env={**os.environ, "PYTHONDONTWRITEBYTECODE": "1"})
    commands.append({"command": [str(arg) for arg in command], "exit_code": completed.returncode,
                     "stdout": completed.stdout, "stderr": completed.stderr})
    (EVIDENCE / "commands.json").write_text(json.dumps(commands, indent=2) + "\n")
    if completed.returncode not in expected_codes:
        raise RuntimeError("Command failed: " + " ".join(str(arg) for arg in command) + "\n" + completed.stderr)
    return completed


def calculate(source, name, script):
    output = EVIDENCE / (name + ".drawio")
    report = EVIDENCE / (name + ".json")
    run([sys.executable, script, source, "--page", "id:schedule", "--reader", READER,
         "--output", output, "--report", report])
    return output, report


def consume(source, name, options, edit=None):
    out = EVIDENCE / name
    command = ["node", HERE / "native-replay-attempt-3.mjs", "--source", source, "--out", out,
               "--module-root", options.module_root, "--drawio-dir", options.drawio_dir, "--page", "schedule"]
    if edit:
        command += ["--edit", edit]
    run(command)
    run([sys.executable, READER, out / "roundtrip.drawio", "--page", "id:schedule", "--review",
         "--rendered-svg", out / "schedule.svg", "--module-root", options.module_root,
         "--render-dir", out / "geometry", "--screenshot", out / "geometry.png",
         "--output", out / "reader.json"])
    review = json.loads((out / "reader.json").read_text())
    assert review["review"]["0"]["coverage"]["status"] == "measured"
    assert not review["review"]["0"]["findings"]
    return out, review["review"]["0"]


def frame(out, title, caption, options):
    run(["node", ROOT / "skills/productive-ui/scripts/export-diagram.mjs", out / "reader.json",
         "--out", out / "client", "--title", title, "--caption", caption,
         "--width", "1060", "--module-root", options.module_root])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--script", type=Path, default=HERE / "overlay/skills/productive-ui/scripts/schedule-drawio.py")
    parser.add_argument("--module-root", type=Path, default=ROOT)
    parser.add_argument("--drawio-dir", type=Path, default=ROOT / ".artifacts/diagram-adapters-29/tools/drawio-32.8.0")
    options = parser.parse_args()
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    report = {"status": "running", "script": str(options.script), "source": str(ORIGINAL_EVIDENCE / "input.drawio")}
    try:
        initial = ORIGINAL_EVIDENCE / "input.drawio"
        first, first_report = calculate(initial, "two-critical", options.script)
        expected_two = verify_calculation(initial, first, first_report)
        original_preserved = preserve(initial, first)
        first_out, first_geometry = consume(first, "two-critical", options, "E=3")
        first_roundtrip = first_out / "roundtrip.drawio"
        native_two = verify_calculation(initial, first_roundtrip, first_report)
        native_two_preserved = preserve(initial, first_roundtrip)
        edit = json.loads((first_out / "edit.json").read_text())
        assert edit["edit"]["id"] == "E"
        assert edit["edit"]["before"] == "2" and edit["edit"]["after"] == "3"
        edited = first_out / "edited.drawio"
        edited_preserved = preserve(initial, edited, {"E": "3"})
        changed, changed_report = calculate(edited, "three-critical", options.script)
        expected_three = verify_calculation(edited, changed, changed_report)
        second_out, second_geometry = consume(changed, "three-critical", options)
        native_three = verify_calculation(edited, second_out / "roundtrip.drawio", changed_report)
        native_three_preserved = preserve(initial, second_out / "roundtrip.drawio", {"E": "3"})
        frame(first_out, "Six days. Two routes control delivery.",
              "A → B → D and A → C → D set the finish. E has 1 day of total float. "
              "Solid borders and lines mark critical work; dashed ones have float. "
              "All dependencies are finish-to-start, with zero lag. Times are days from project start. "
              "ES/EF: earliest start/finish. LS/LF: latest start/finish. TF: total float.", options)
        frame(second_out, "Six days. All three branches are critical.",
              "After changing E to 3 days, A → E → D joins A → B → D and A → C → D. "
              "Every activity now has zero total float. All dependencies remain finish-to-start, with zero lag. "
              "Times are days from project start. ES/EF: earliest start/finish. "
              "LS/LF: latest start/finish. TF: total float.", options)
        decimal_root, _, decimal_records = read_source(initial)
        decimal_values = {"A": "0.1", "B": "0.2", "C": "0.2", "E": "0.1", "D": "0.3"}
        for owner in decimal_root.findall("./diagram[@id='schedule']/mxGraphModel/root/object"):
            if owner.get("id") in decimal_values:
                owner.set("duration", decimal_values[owner.get("id")])
        decimal_input = EVIDENCE / "decimal-input.drawio"
        ET.ElementTree(decimal_root).write(decimal_input, encoding="utf-8", xml_declaration=True)
        decimal_output, decimal_report = calculate(decimal_input, "decimal", options.script)
        expected_decimal = verify_calculation(decimal_input, decimal_output, decimal_report)
        assert expected_decimal["duration"] == "0.6"
        (EVIDENCE / "independent-expected.json").write_text(json.dumps(
            {"two": expected_two, "three": expected_three, "decimal": expected_decimal}, indent=2) + "\n")
        report.update(status="passed", native_consumer=edit["consumer"], native_version=edit["version"],
                      two_critical=expected_two, three_critical=expected_three, exact_decimal=expected_decimal,
                      preservation={"calculated": original_preserved, "native_two": native_two_preserved,
                                    "ordinary_edit": edited_preserved, "native_three": native_three_preserved},
                      visible_metrics="Every ES/EF/LS/LF/TF label equals independently derived and native saved properties",
                      geometry={"two": first_geometry, "three": second_geometry}, native_edit=edit["edit"],
                      visual_review="SVG, standalone PNG and client PNG produced; inspect the actual images")
    except Exception as exc:
        report.update(status="failed", error=str(exc))
        raise
    finally:
        (EVIDENCE / "verification.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"status": report["status"], "duration": report["two_critical"]["duration"],
                      "critical_paths_before": report["two_critical"]["critical_paths"],
                      "critical_paths_after": report["three_critical"]["critical_paths"],
                      "e_float_before": report["two_critical"]["activities"]["E"]["TF"],
                      "evidence": str(EVIDENCE)}, indent=2))


if __name__ == "__main__":
    main()
