#!/usr/bin/env python3
"""Semantic regression tests; --native adds actual official renderer consumers."""
import argparse
import base64
import importlib.util
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from urllib.parse import quote
import zlib

ROOT = Path(__file__).resolve().parents[1]
READER = ROOT / "skills/productive-ui/scripts/read-diagram.py"
FIXTURES = Path(__file__).with_name("fixtures") / "diagram-adapters"
spec = importlib.util.spec_from_file_location("diagram_reader", READER)
reader = importlib.util.module_from_spec(spec)
spec.loader.exec_module(reader)

OPTIONS = argparse.ArgumentParser(add_help=False)
OPTIONS.add_argument("--native", action="store_true")
OPTIONS.add_argument("--module-root", type=Path)
OPTIONS.add_argument("--plantuml-jar", type=Path)
OPTIONS.add_argument("--native-output", type=Path)
args, remaining = OPTIONS.parse_known_args()
if args.native and (not args.module_root or not args.plantuml_jar):
    OPTIONS.error("--native requires --module-root and --plantuml-jar")


class SourceSemantics(unittest.TestCase):
    def test_drawio_original_text_ids_relations_and_groups(self):
        result = reader.read_diagram(FIXTURES / "reading-day.drawio")
        self.assertEqual(result["source_text"], (FIXTURES / "reading-day.drawio").read_bytes().decode("utf-8"))
        page = result["pages"][0]
        nodes = {n["id"]: n for n in page["nodes"]}
        edges = {e["id"]: e for e in page["edges"]}
        original = json.loads((FIXTURES / "original-inputs.json").read_text())
        self.assertEqual(nodes["request"]["label_raw"], original["intake"])
        self.assertEqual(nodes["notes"]["label_raw"], original["long"])
        self.assertEqual(nodes["spaces"]["label_raw"], original["spaces"])
        self.assertEqual(nodes["request"]["properties"]["owner"], "Léa Martin  ")
        self.assertEqual(nodes["request"]["ancestors"], ["station", "team", "1", "0"])
        self.assertEqual((edges["handoff"]["source"], edges["handoff"]["target"], edges["handoff"]["direction"]),
                         ("request", "desk", "forward"))
        self.assertEqual(page["labels"][0]["owner_id"], "handoff")

    def test_compressed_drawio_and_explicit_page_selection(self):
        source = '<mxGraphModel><root><mxCell id="0"/><mxCell id="1" parent="0"/><mxCell id="café" parent="1" vertex="1" value="  A&#10;&#10;"/></root></mxGraphModel>'
        compressor = zlib.compressobj(wbits=-15)
        payload = compressor.compress(quote(source, safe="").encode()) + compressor.flush()
        encoded = base64.b64encode(payload).decode()
        native = '<mxfile><diagram id="a" name="同名">' + encoded + '</diagram><diagram id="b" name="同名">' + encoded + '</diagram></mxfile>\r\n'
        with tempfile.TemporaryDirectory() as directory:
            file = Path(directory) / "pages.drawio"; file.write_bytes(native.encode())
            with self.assertRaises(reader.DiagramError): reader.read_diagram(file)
            with self.assertRaises(reader.DiagramError): reader.read_diagram(file, ["name:同名"])
            result = reader.read_diagram(file, ["id:b"])
            self.assertEqual(result["source_text"], native)
            self.assertEqual(result["selected_pages"], [1])
            self.assertEqual(result["pages"][0]["nodes"][0]["label_raw"], "  A\n\n")

    def test_excalidraw_every_original_field_is_retained(self):
        source = FIXTURES / "reading-day.excalidraw"
        data = json.loads(source.read_text())
        result = reader.read_diagram(source)
        self.assertEqual(result["native_document"], data)
        original = json.loads((FIXTURES / "original-inputs.json").read_text())
        spaces = next(e for e in data["elements"] if e["id"] == "spaces")
        self.assertEqual(spaces["text"], original["spaces"])
        self.assertEqual(spaces["originalText"], original["spaces"])
        self.assertEqual(result["source_text"], source.read_bytes().decode())
        records = [r for kind in ("nodes", "groups", "edges", "labels") for r in result["pages"][0][kind] if "source_record" in r]
        self.assertEqual({r["id"]: r["source_record"] for r in records}, {r["id"]: r for r in data["elements"]})
        groups = {r["id"]: r for r in result["pages"][0]["groups"]}
        self.assertTrue(groups["team"]["virtual"])
        self.assertIn("request", groups["station"]["children"])

    def test_excalidraw_duplicate_id_is_an_error(self):
        with self.assertRaisesRegex(reader.DiagramError, "Duplicate"):
            reader.read_diagram(FIXTURES / "reading-day-duplicate-id.excalidraw")

    def test_missing_binding_is_a_finding_without_fake_geometry(self):
        result = reader.read_diagram(FIXTURES / "reading-day-missing-binding.excalidraw")
        report = reader.review_page(result["pages"][0])
        self.assertIn("missing-reference", [f["code"] for f in report["findings"]])
        self.assertEqual(report["coverage"]["status"], "partial")
        self.assertEqual(report["coverage"]["node_bounds"]["measured"], 0)

    def test_missing_drawio_target_keeps_original_reference(self):
        result = reader.read_diagram(FIXTURES / "reading-day-missing-target.drawio", review=True)
        self.assertEqual(result["pages"][0]["edges"][0]["target"], "absent-desk")
        self.assertIn("missing-reference", [f["code"] for f in result["review"]["0"]["findings"]])
        self.assertEqual(result["status"], "partial")

    def test_source_geometry_never_masquerades_as_native_measurement(self):
        result = reader.read_diagram(FIXTURES / "reading-day.drawio", review=True)
        self.assertEqual(result["status"], "partial")
        self.assertEqual(result["review"]["0"]["coverage"]["node_bounds"], {"measured": 0, "expected": 5})
        self.assertIn("native-svg-required", [d["code"] for d in result["diagnostics"]])

    def test_unknown_excalidraw_type_is_explicit_and_keeps_content(self):
        data = {"type": "excalidraw", "version": 2, "elements": [{"id": "unusual", "type": "futureShape", "x": 1, "y": 2, "width": 30, "height": 40, "caption": " 原文\n"}]}
        with tempfile.TemporaryDirectory() as directory:
            file = Path(directory) / "new.excalidraw"; file.write_text(json.dumps(data))
            result = reader.read_diagram(file)
            self.assertEqual(result["status"], "partial")
            self.assertEqual(result["pages"][0]["nodes"][0]["source_record"], data["elements"][0])

    def test_failed_native_model_has_no_zero_issue_verdict(self):
        for status in ("error", "unsupported"):
            page = reader.empty_page(); page["native_status"] = status
            report = reader.review_page(page)
            self.assertEqual(report["status"], "unavailable")
            self.assertIsNone(report["findings"])
            self.assertEqual(report["coverage"]["status"], "unavailable")

    def test_malformed_xml_is_an_error(self):
        with self.assertRaises(reader.DiagramError):
            reader.read_diagram(FIXTURES / "reading-day-malformed.drawio")

    def test_cli_partial_exit_and_json_are_consistent(self):
        with tempfile.TemporaryDirectory() as directory:
            output = Path(directory) / "result.json"
            command = [sys.executable, str(READER), str(FIXTURES / "reading-day.drawio"), "--review", "--output", str(output)]
            completed = subprocess.run(command, capture_output=True, text=True)
            self.assertEqual(completed.returncode, 3, completed.stderr)
            self.assertEqual(json.loads(output.read_text())["status"], "partial")


if args.native:
    class NativeConsumers(unittest.TestCase):
        @classmethod
        def setUpClass(cls):
            cls.temporary = tempfile.TemporaryDirectory(prefix="pui-diagram-tests-")
            cls.output = args.native_output or Path(cls.temporary.name)
            cls.output.mkdir(parents=True, exist_ok=True)
            cls.runs = []

        @classmethod
        def tearDownClass(cls):
            (cls.output / "commands.json").write_text(json.dumps(cls.runs, ensure_ascii=False, indent=2) + "\n")
            cls.temporary.cleanup()

        def consume(self, source, name, extra=()):
            directory = self.output / name
            output = self.output / (name + ".json")
            command = [sys.executable, str(READER), str(FIXTURES / source), "--review", "--module-root",
                       str(args.module_root), "--render-dir", str(directory), "--output", str(output),
                       "--plantuml-jar", str(args.plantuml_jar), *extra]
            completed = subprocess.run(command, capture_output=True, text=True)
            self.runs.append({"name": name, "command": command, "exit_code": completed.returncode,
                              "stdout": completed.stdout, "stderr": completed.stderr})
            self.assertTrue(output.exists(), completed.stderr)
            return completed.returncode, json.loads(output.read_text())

        def test_mermaid_original_graph_and_real_geometry(self):
            code, result = self.consume("reading-day-complete.mmd", "mermaid")
            self.assertEqual(code, 0, result["diagnostics"])
            self.assertEqual(result["source_text"], (FIXTURES / "reading-day-complete.mmd").read_bytes().decode())
            page = result["pages"][0]
            edge = next(e for e in page["edges"] if e["id"] == "handoff")
            self.assertEqual((edge["source"], edge["target"], edge["id_origin"]), ("request", "desk", "source"))
            self.assertEqual(len(page["groups"]), 2)
            original = json.loads((FIXTURES / "original-inputs.json").read_text())
            self.assertIn(original["long"], result["source_text"])
            self.assertIn(original["spaces"], result["source_text"])
            self.assertEqual(result["review"]["0"]["coverage"]["edge_routes"], {"measured": 2, "expected": 2})

        def test_mermaid_unsupported_sequence_is_not_an_empty_clean_graph(self):
            code, result = self.consume("unsupported-sequence.mmd", "unsupported-mermaid")
            self.assertEqual(code, 3)
            self.assertEqual(result["status"], "unsupported")
            self.assertEqual(result["review"]["0"]["status"], "unavailable")
            self.assertIsNone(result["review"]["0"]["findings"])
            self.assertTrue((self.output / "unsupported-mermaid/page-0.svg").exists())

        def test_mermaid_parser_error_is_retained(self):
            code, result = self.consume("malformed.mmd", "malformed-mermaid")
            self.assertEqual(code, 2)
            self.assertEqual(result["status"], "error")
            self.assertTrue(result["diagnostics"])

        def test_excalidraw_bad_bounds_are_found_and_routes_are_explicit(self):
            code, result = self.consume("reading-day-bad.excalidraw", "bad-excalidraw")
            self.assertEqual(code, 3)
            codes = {f["code"] for f in result["review"]["0"]["findings"]}
            self.assertIn("bound-label-outside-node", codes)
            self.assertIn("child-outside-group", codes)
            self.assertEqual(result["review"]["0"]["coverage"]["edge_routes"], {"measured": 0, "expected": 2})

        def test_plantuml_native_qualified_ids_members_and_relations(self):
            code, result = self.consume("reading-day-multiline.puml", "plantuml")
            self.assertEqual(code, 0, result["diagnostics"])
            page = result["pages"][0]
            request = next(n for n in page["nodes"] if n["source_id"] == "request")
            self.assertEqual(request["id"], "team.station.request")
            self.assertEqual(request["body_lines"], json.loads((FIXTURES / "original-inputs.json").read_text())["members"])
            handoff = next(e for e in page["edges"] if e["source"] == "team.station.request")
            self.assertEqual((handoff["target"], handoff["arrows"]), ("team.station.desk", {"start": "NONE", "end": "ARROW"}))
            self.assertEqual(result["source_text"], (FIXTURES / "reading-day-multiline.puml").read_bytes().decode())
            self.assertEqual(result["review"]["0"]["coverage"]["edge_routes"], {"measured": 2, "expected": 2})

        def test_plantuml_stereotype_and_multiplicity_remain_native_fields(self):
            code, result = self.consume("plantuml-details.puml", "plantuml-details")
            self.assertEqual(code, 0, result["diagnostics"])
            page = result["pages"][0]
            request = next(n for n in page["nodes"] if n["source_id"] == "request")
            self.assertIn("Coordinator", request["stereotype"])
            edge = page["edges"][0]
            self.assertEqual((edge["source_quantifier"], edge["target_quantifier"]), ("1", "0..*"))
            self.assertEqual((edge["source"], edge["target"]), ("request", "desk"))

        def test_plantuml_unsupported_sequence_retains_native_render(self):
            code, result = self.consume("unsupported-sequence.puml", "unsupported-plantuml")
            self.assertEqual(code, 3)
            self.assertEqual(result["review"]["0"]["status"], "unavailable")
            self.assertTrue((self.output / "unsupported-plantuml/page-0.svg").exists())

        def test_plantuml_syntax_error_retains_location_and_native_error_svg(self):
            code, result = self.consume("plantuml-probe.puml", "malformed-plantuml")
            self.assertEqual(code, 2)
            self.assertEqual(result["review"]["0"]["status"], "unavailable")
            self.assertIn("plantuml-syntax-error", [d["code"] for d in result["diagnostics"]])
            self.assertTrue((self.output / "malformed-plantuml/page-0.svg").exists())

        def test_drawio_native_bad_geometry_matches_source_ids(self):
            code, result = self.consume("reading-day-bad.drawio", "bad-drawio",
                ["--rendered-svg", str(FIXTURES / "reading-day-bad-native.svg")])
            self.assertEqual(code, 1)
            findings = result["review"]["0"]["findings"]
            self.assertTrue(any(f["code"] == "node-overlap" and f["ids"] == ["request", "desk"] for f in findings))
            self.assertTrue(any(f["code"] == "child-outside-group" and f["ids"] == ["volunteer", "team"] for f in findings))
            self.assertEqual(result["review"]["0"]["coverage"]["status"], "measured")


if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0], *remaining])
