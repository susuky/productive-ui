#!/usr/bin/env python3
"""Exercise authored HTML/SVG with a real browser and the existing geometry review."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "scripts/fixtures/diagram-adapters"
READER = ROOT / "skills/productive-ui/scripts/read-diagram.py"
parser = argparse.ArgumentParser(add_help=False)
parser.add_argument("--output", type=Path)
options, remaining = parser.parse_known_args()

class EditorialBrowserReview(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temporary = tempfile.TemporaryDirectory(prefix="pui-editorial-review-") if not options.output else None
        cls.output = options.output or Path(cls.temporary.name)
        cls.output.mkdir(parents=True, exist_ok=True)

    @classmethod
    def tearDownClass(cls):
        if cls.temporary:
            cls.temporary.cleanup()

    def consume(self, source, label, extra=()):
        result_path = self.output / (label + ".json")
        before = source.read_bytes()
        command = [sys.executable, str(READER), str(source), "--review",
                   "--module-root", str(ROOT), "--output", str(result_path),
                   "--screenshot", str(self.output / (label + ".png")), *extra]
        completed = subprocess.run(command, cwd=ROOT, capture_output=True, text=True)
        (self.output / (label + ".process.json")).write_text(json.dumps({
            "argv": command, "exit_code": completed.returncode,
            "stdout": completed.stdout, "stderr": completed.stderr}, indent=2) + "\n")
        self.assertTrue(result_path.exists(), completed.stderr)
        result = json.loads(result_path.read_text())
        self.assertEqual(source.read_bytes(), before)
        self.assertEqual(result["source_text"], before.decode("utf-8"))
        return completed.returncode, result

    def test_svg_complete_authored_graph_and_actual_geometry(self):
        code, result = self.consume(FIXTURES / "editorial-publication.svg", "svg-good", ["--format", "svg"])
        self.assertEqual(code, 0, result.get("diagnostics"))
        page = result["pages"][0]
        self.assertEqual(len(page["nodes"]), 4)
        self.assertEqual([(e["source"], e["target"]) for e in page["edges"]],
                         [("draft","review"),("review","published"),("review","changes"),("changes","review")])
        self.assertIn("Editorial review", next(n["label"] for n in page["nodes"] if n["id"] == "review"))
        self.assertEqual(page["native_svg"], (FIXTURES / "editorial-publication.svg").read_text())
        self.assertEqual(result["review"]["0"]["coverage"]["edge_routes"], {"measured":4,"expected":4})

    def test_svg_real_defects_reach_existing_checks(self):
        code, result = self.consume(FIXTURES / "editorial-publication-bad.svg", "svg-bad", ["--format", "svg"])
        self.assertEqual(code, 1)
        codes = {f["code"] for f in result["review"]["0"]["findings"]}
        self.assertTrue({"node-overlap","label-outside-node","missing-reference","edge-through-node"} <= codes, codes)

    def test_unannotated_html_mapping_and_transformed_routes(self):
        mapping = FIXTURES / "editorial-publication.map.json"
        code, result = self.consume(FIXTURES / "editorial-publication.html", "html-mapped",
                                    ["--editorial-map", str(mapping)])
        self.assertEqual(code, 0, result.get("diagnostics"))
        self.assertEqual(result["editorial_map"], json.loads(mapping.read_text()))
        page = result["pages"][0]
        self.assertEqual(page["viewport"]["width"], 1000)
        self.assertAlmostEqual(page["nodes"][0]["rendered_bounds"]["width"], 165, delta=.1)
        self.assertEqual(result["review"]["0"]["coverage"]["status"], "measured")
        self.assertEqual(result["review"]["0"]["findings"], [])
        self.assertLessEqual(max(e["rendered_route"]["maximum_sample_spacing"] for e in page["edges"]), 2)

    def test_html_without_relationship_model_reports_partial(self):
        code, result = self.consume(FIXTURES / "editorial-publication.html", "html-without-map")
        self.assertEqual(code, 3)
        self.assertIn("editorial-model-required", [d["code"] for d in result["diagnostics"]])
        self.assertEqual(result["review"]["0"]["status"], "unavailable")
        self.assertIsNone(result["review"]["0"]["findings"])

    def test_unmatched_node_selector_is_unmeasured(self):
        model = json.loads((FIXTURES / "editorial-publication.map.json").read_text())
        model["nodes"][0]["selector"] = "#missing-node"
        mapping = self.output / "unmatched.map.json"
        mapping.write_text(json.dumps(model))
        code, result = self.consume(FIXTURES / "editorial-publication.html", "html-unmatched",
                                    ["--editorial-map", str(mapping)])
        self.assertEqual(code, 3)
        self.assertEqual(result["review"]["0"]["coverage"]["unmeasured_nodes"], ["draft"])
        self.assertEqual(result["pages"][0]["warnings"][0]["code"], "unmatched-selector")

if __name__ == "__main__":
    unittest.main(argv=[sys.argv[0], *remaining])
