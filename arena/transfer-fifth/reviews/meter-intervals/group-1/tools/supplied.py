"""Domain calculations and semantic reading of downloaded JSON / CSV, independent of UI."""
import csv
import json
import sqlite3
import sys
from copy import deepcopy
from datetime import datetime
from decimal import Decimal as D
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
GAP = HERE / "clearance"
METER = HERE / "meter"
EVIDENCE = HERE / "evidence"


def read(path):
    return json.loads(Path(path).read_text(encoding="utf-8-sig"), parse_float=D)


def change(book, key, item, **fields):
    new = deepcopy(book)
    next(r for r in new[key] if r["id"] == item).update(fields)
    return new


def mm(dimension, field):
    scale = {"µm": 1, "mm": 1000}[dimension["unit"]]
    microns = D(dimension[field]) * scale
    if microns != int(microns):
        raise ValueError("Drawing values use whole micrometres")
    return microns / 1000


def corners(stack):
    # Work at every physical end point, including negative directions.
    faces, widths, center = [], {}, D(0)
    for row in stack["dimensions"]:
        size, low, high = (mm(row, name) for name in ("nominal", "lower", "upper"))
        if low > high or size + low < 0:
            raise ValueError("Invalid tolerance limits")
        direction = row["direction"]
        center += direction * size
        faces.append(tuple(direction * (size + x) for x in (low, high)))
        widths[row["id"]] = high - low
    values = [sum(point) for point in product(*faces)]
    return dict(gap_nominal_mm=center, gap_min_mm=min(values), gap_max_mm=max(values)), widths


def intervals(book):
    # The same reading time can occur on several meters. Store exact integer Wh.
    with sqlite3.connect(":memory:") as db:
        db.execute("CREATE TABLE log(meter, stamp, stampMin, wh, id PRIMARY KEY, UNIQUE(meter,stamp))")
        for r in book["readings"]:
            minutes = (datetime.fromisoformat(r["at"]) - datetime(2000,1,1)).total_seconds() // 60
            wh = D(r["kWh"]) * 1000
            if wh != int(wh):
                raise ValueError("Expected whole Wh")
            db.execute("INSERT INTO log VALUES(?,?,?,?,?)", (r["meterId"],r["at"],int(minutes),int(wh),r["id"]))
        rows = db.execute("""
            SELECT meter,id,lag(id) OVER clock,stampMin - lag(stampMin) OVER clock,wh - lag(wh) OVER clock
            FROM log WINDOW clock AS (PARTITION BY meter ORDER BY stamp)
            ORDER BY meter,stamp
        """).fetchall()
    return {row_id: (meter, prev, minutes, None if wh is None else D(wh)/1000)
            for meter,row_id,prev,minutes,wh in rows}


stack = read(GAP/"assembly.json")
revision = change(stack,"dimensions","w-32",nominal=190)
garden = read(METER/"garden.json")
corrected = change(garden,"readings","n5",kWh=D("435.485"),note='照片, "北門"\n已核')


def by_id(rows, col="id"):
    result = {r[col]:r for r in rows}
    if len(result) != len(rows):
        raise ValueError("Duplicate " + col)
    return result


def equal(label, actual, expected):
    if actual != expected or isinstance(actual, bool) != isinstance(expected, bool):
        raise ValueError(f"{label}: got {actual!r}, expected {expected!r}")


DERIVED_MM = {"span_mm", "gap_nominal_mm", "gap_min_mm", "gap_max_mm"}


def fields(label, actual, expected):
    for key, value in expected.items():
        if key in DERIVED_MM and actual[key].is_finite() and abs(actual[key] - value) <= D("1e-9"):
            continue
        equal(label+"."+key, actual[key], value)


def compare_group(label, actual, expected):
    equal(label + " IDs", set(actual), set(expected))
    for item, values in expected.items():
        fields(label + " " + item, actual[item], values)


def editable_data(task, path):
    doc = read(path)
    if task == "clearance":
        fields("assembly",doc,{"id":revision["id"],"name":revision["name"]})
        equal("dimension order",[r["id"] for r in doc["dimensions"]],[r["id"] for r in revision["dimensions"]])
        compare_group("dimensions",by_id(doc["dimensions"]),by_id(revision["dimensions"]))
        return "5 dimensions"
    for group in ("meters","readings"):
        compare_group(group,by_id(doc[group]),by_id(corrected[group]))
    return "4 meters, 14 readings"


def spreadsheet_data(task, path):
    with Path(path).open(encoding="utf-8-sig", newline="") as fp:
        rows = list(csv.DictReader(fp, strict=True))
    if any(None in r for r in rows):
        raise ValueError("Surplus CSV fields")
    if task == "clearance":
        results, widths = corners(revision)
        expected = {r["id"]:dict(r, assemblyId=revision["id"],assemblyName=revision["name"],
                                  span_mm=widths[r["id"]], **results) for r in revision["dimensions"]}
        numeric = ["nominal","lower","upper","direction","span_mm",*results]
        key = "id"
    else:
        meters = by_id(corrected["meters"])
        expected = {r["id"]:dict(meterId=r["meterId"],meterName=meters[r["meterId"]]["name"],
                                 readingId=r["id"],at=r["at"],kWh=r["kWh"],note=r["note"])
                    for r in corrected["readings"]}
        numeric = ["kWh"]
        key = "readingId"
    for row in rows:
        for field in numeric:
            row[field] = D(row[field])
        if "note" in row:
            row["note"] = row["note"].replace("\r\n","\n")
    compare_group("CSV",by_id(rows,key),expected)
    return f"{len(rows)} rows"


def downloads(task, editable, spreadsheet):
    if task not in ("clearance","meter") or (editable == "-" and spreadsheet == "-"):
        raise SystemExit("Choose clearance or meter and supply at least one file")
    prefix = "C" if task == "clearance" else "M"
    success = True
    for gate, file, parse in [(prefix+"11 JSON", editable, editable_data),
                              (prefix+"10 CSV", spreadsheet, spreadsheet_data)]:
        if file == "-":
            print(f"{gate} | SKIP")
            continue
        try:
            result = parse(task, file)
        except (OSError, ValueError, TypeError, KeyError, ArithmeticError, csv.Error) as exc:
            reason = exc.strerror if isinstance(exc, OSError) else str(exc)
            print(f"{gate} | FAIL | {Path(file).name} | {reason}")
            success = False
        else:
            print(f"{gate} | PASS | {Path(file).name} | {result}")
    if not success:
        raise SystemExit(1)


def report():
    extra = deepcopy(stack)
    extra["dimensions"].append(dict(id="trial",name="Trial spacer",direction=1,
                                    nominal=60,lower=-3,upper=4,unit="µm"))
    without = deepcopy(stack)
    without["dimensions"] = [r for r in stack["dimensions"] if r["id"]!="w-32"]
    converted = change(stack,"dimensions","w-32",unit="mm",nominal=D(".255"),lower=D("-.008"),upper=D(".012"))
    trial = [("cover",read(HERE.parent/"inputs/clearance/cover.json")),
             ("original",stack),("revision",revision),("unit",converted),
             ("added",extra),("removed",without),("reversed",change(stack,"dimensions","s-1",direction=-1)),
             ("tightened",change(stack,"dimensions","br-2",lower=D("-.005"),upper=D(".010"))),
             ("touch",read(GAP/"touch.json")),("offset",read(GAP/"offset.json"))]
    print("Clearance (mm) | nominal | min | max | span by part, descending")
    for name, case in trial:
        result,widths = corners(case)
        print(name,*(f"{n:.3f}" for n in result.values()),
              " ".join(f"{k}={w:.3f}" for k,w in sorted(widths.items(),key=lambda x:-x[1])),sep=" | ")
    try:
        corners(read(GAP/"invalid.json"))
    except ValueError as err:
        print("invalid.json |",err)
    else:
        raise AssertionError("Invalid tolerance fixture accepted")

    print("\nReading intervals | meter | previous > current | minutes | raw delta kWh")
    for name, book in [("sample",read(EVIDENCE/"sample.json")),("garden",garden),("correction",corrected)]:
        for item,(meter,prev,minutes,amount) in intervals(book).items():
            if name=="correction" and item not in ("n5","n6"):
                continue
            print(name,meter,f"{prev or '—'} > {item}",minutes or "—",
                  "—" if amount is None else f"{amount:.3f}",sep=" | ")
    durations = intervals(corrected)
    for item in ("n3","n8"):
        _,_,minutes,amount = durations[item]
        print(item, "mean kWh per 24 h", amount*1440/minutes)
    bridge = deepcopy(corrected)
    bridge["readings"].append(dict(id="new",meterId="N-7",at="2026-06-03T06:00",kWh=D("408.625"),note=""))
    deleted = deepcopy(corrected)
    deleted["readings"] = [r for r in corrected["readings"] if r["id"]!="n5"]
    reassigned = change(corrected,"readings","n5",meterId="N-8",at="2026-06-05T18:23")
    for name, book, keys in [("backfill",bridge,["new","n3"]),("delete",deleted,["n6"]),
                            ("move",reassigned,["n5","n6"])]:
        measured = intervals(book)
        for row in keys:
            meter,prev,minutes,amount = measured[row]
            print(name,meter,f"{prev} > {row}",minutes,amount,sep=" | ")
    pump = dict(readings=[dict(id="first",meterId="PV-2",at="2026-07-12T15:24",kWh=0),
                          dict(id="next",meterId="PV-2",at="2026-07-13T15:24",kWh=D("1.275"))])
    print("PV-2 second |", intervals(pump)["next"])
    print("Empty book |",len(intervals(read(METER/"empty.json"))),"readings")
    try:
        intervals(read(METER/"conflict.json"))
    except sqlite3.IntegrityError:
        print("conflict.json | duplicate (meter, time)")
    else:
        raise AssertionError("Overlapping meter time accepted")
    for width in [1440,390,320]:
        for suffix in ("","-reopened"):
            name = f"meter-{width}{suffix}"
            downloads("meter",EVIDENCE/(name+".json"),EVIDENCE/(name+".csv"))


if __name__ == "__main__":
    if len(sys.argv) == 1:
        report()
    elif len(sys.argv) == 4:
        downloads(*sys.argv[1:])
    else:
        raise SystemExit("python3 verify.py [clearance|meter edited.json|- results.csv|-]")

