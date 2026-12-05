#!/usr/bin/env python3
"""Focused CSS and DTCG font-family export semantics."""
from pathlib import Path
import importlib.util
import unittest
import copy

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location("exporter", root / "skills/productive-ui/scripts/export-design-system.py")
exporter = importlib.util.module_from_spec(spec)
spec.loader.exec_module(exporter)

class FontSemantics(unittest.TestCase):
 def test_generic_string(self):
  self.assertEqual(exporter.value_to_css('fontFamily','sans-serif'),'sans-serif')
 def test_generic_case(self):
  self.assertEqual(exporter.value_to_css('fontFamily',['SYSTEM-UI','SERIF']),'system-ui, serif')
 def test_mixed_named_fallbacks(self):
  self.assertEqual(exporter.value_to_css('fontFamily',['Noto Sans TC','Arial','sans-serif']),'"Noto Sans TC", "Arial", sans-serif')
 def test_wide_keywords_remain_names(self):
  self.assertEqual(exporter.value_to_css('fontFamily',['inherit','initial','revert','default']),'"inherit", "initial", "revert", "default"')
 def test_quote_backslash(self):
  self.assertEqual(exporter.font_family_to_css('Reader "A" \\ B'),'"Reader \\"A\\" \\\\ B"')
 def test_css_control_escapes(self):
  self.assertEqual(exporter.font_family_to_css('A\nB\tC\rD\x7fE'),'"A\\a B\\9 C\\d D\\7f E"')
 def test_null_replacement(self):
  self.assertEqual(exporter.font_family_to_css('A\x00B'),'"A\ufffdB"')
 def test_alias_and_page_override_preserve_data(self):
  master={'font':{'family':{'$type':'fontFamily','$value':['Noto Sans TC','sans-serif']},'body':{'$type':'fontFamily','$value':'{font.family}'}}}
  page={'font':{'family':{'$value':['Reader "A"','monospace']}}}
  original=copy.deepcopy(master);merged,css=exporter.export(master,page)
  self.assertEqual(master,original);self.assertEqual(merged['font']['family']['$value'],page['font']['family']['$value'])
  self.assertIn('--font-body: var(--font-family);',css);self.assertIn('monospace;',css)

if __name__ == "__main__":
 unittest.main(verbosity=2)
