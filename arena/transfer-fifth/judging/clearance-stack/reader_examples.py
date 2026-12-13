"""Reproduce the pre-freeze reader examples. Uses existing downloads, no browser."""
import csv
import json
import subprocess
import sys
import tempfile
from pathlib import Path

here = Path(__file__).resolve().parent


def check(title, task, editable, spreadsheet, expected):
    result = subprocess.run([sys.executable,here/"verify.py",task,editable,spreadsheet],
                            capture_output=True,text=True)
    lines = result.stdout.strip().splitlines()
    prefix = "C" if task == "clearance" else "M"
    actual = [" | ".join(line.split(" | ")[:2]) for line in lines]
    assert actual == [prefix+"11 JSON | "+expected[0],prefix+"10 CSV | "+expected[1]], (lines,result.stderr)
    assert result.returncode == int("FAIL" in expected)
    print(title,*lines,sep="\n")


with tempfile.TemporaryDirectory(dir=here) as folder:
    work = Path(folder)
    drawing = json.loads((here/"clearance/assembly.json").read_text())
    drawing["dimensions"][3]["nominal"] = 190
    doc = work/"revised.json"
    doc.write_text(json.dumps(drawing))
    sheet = work/"result.csv"
    columns = "assemblyId assemblyName id name direction nominal lower upper unit span_mm gap_nominal_mm gap_min_mm gap_max_mm".split()
    rows = [dict(row, assemblyId=drawing["id"],assemblyName=drawing["name"],span_mm=span,
                 gap_nominal_mm="0.140",gap_min_mm="0.016",gap_max_mm="0.199")
            for row,span in zip(drawing["dimensions"],["0.050","0.070","0.035","0.020","0.008"])]

    def write(**first):
        with sheet.open("w",encoding="utf-8-sig",newline="") as f:
            writer = csv.DictWriter(f,fieldnames=columns[::-1])
            writer.writeheader()
            writer.writerows([dict(rows[0],**first),*rows[1:]][::-1])
        return sheet

    check("Exact input, quoted text, BOM, reordered columns and rows", "clearance",doc,write(),("PASS","PASS"))
    check("No JSON, numerical tail", "clearance","-",write(gap_min_mm="0.016000000000000916"),("SKIP","PASS"))
    check("JSON unavailable, inclusive upper and lower limits", "clearance",work/"missing.json",
          write(gap_min_mm="0.016000001",span_mm="0.049999999"),("FAIL","PASS"))
    check("Outside numerical allowance", "clearance",doc,write(gap_min_mm="0.0160000011"),("PASS","FAIL"))
    check("One micrometre error", "clearance",doc,write(gap_max_mm="0.198"),("PASS","FAIL"))
    check("Unrounded source required", "clearance",doc,write(nominal="15.2000000001"),("PASS","FAIL"))
    check("Unit changed", "clearance",doc,write(unit="µm"),("PASS","FAIL"))
    drawing["dimensions"][3]["id"]="w-33"
    doc.write_text(json.dumps(drawing))
    check("ID changed, valid sheet", "clearance",doc,write(),("FAIL","PASS"))
    good = here/"evidence/meter-320.json"
    ledger = here/"evidence/meter-320.csv"
    check("Only meter JSON", "meter",good,"-",("PASS","SKIP"))
    doc.write_text("{")
    check("Malformed JSON, valid meter CSV", "meter",doc,ledger,("FAIL","PASS"))
    sheet.write_text(ledger.read_text().replace("435.485","403.485"))
    check("Valid JSON, stale meter CSV", "meter",good,sheet,("PASS","FAIL"))
