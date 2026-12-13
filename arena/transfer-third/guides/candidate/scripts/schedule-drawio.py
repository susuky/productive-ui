#!/usr/bin/env python3
"""Recalculate a finish-to-start draw.io schedule from native duration properties."""
import argparse
from collections import deque
from decimal import Decimal, InvalidOperation, localcontext
import importlib.util
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


def number(value, field):
    try:
        result = Decimal(str(value))
    except InvalidOperation as exc:
        raise ValueError(field + ": enter a decimal number.") from exc
    if not result.is_finite():
        raise ValueError(field + ": enter a finite decimal number.")
    return result


def decimal_text(value):
    result = format(value, "f")
    return result.rstrip("0").rstrip(".") if "." in result else result


def load_reader(path):
    spec = importlib.util.spec_from_file_location("pui_drawio_reader", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def entries(model, reader):
    roots = reader.children(model, "root")
    if not roots:
        raise ValueError("The selected draw.io page has no cell root.")
    result = {}
    for entry in roots[0]:
        if reader.local_name(entry.tag) == "mxCell":
            cell, owner = entry, entry
        else:
            cells = reader.children(entry, "mxCell")
            if not cells:
                continue
            cell, owner = cells[0], entry
        identifier = cell.get("id") or owner.get("id")
        if identifier in result:
            raise ValueError("Duplicate native id: " + str(identifier))
        result[identifier] = (owner, cell)
    return result


def property_value(pair, name, default=None):
    owner, cell = pair
    return owner.get(name, cell.get(name, default))


def put_style(cell, updates):
    """Change only the presentation fields owned by the schedule."""
    parts = cell.get("style", "").split(";")
    seen, output = set(), []
    for part in parts:
        if not part:
            continue
        key = part.partition("=")[0]
        if key in updates:
            if key not in seen:
                output.append(key + "=" + updates[key])
            seen.add(key)
        else:
            output.append(part)
    output.extend(key + "=" + value for key, value in updates.items() if key not in seen)
    cell.set("style", ";".join(output) + ";")


def collect(model, selected, reader, start_override=None):
    # Invoke the existing adapter first: IDs, parents and source geometry stay native.
    page = reader.extract_page(selected)
    native = entries(model, reader)
    activities = {}
    for record in page["nodes"]:
        pair = native[record["id"]]
        duration = property_value(pair, "duration")
        if duration is None:
            continue
        duration = number(duration, record["id"] + ".duration")
        if duration < 0:
            raise ValueError(record["id"] + ".duration: use zero or a positive duration.")
        activities[record["id"]] = {
            "id": record["id"],
            "title": property_value(pair, "scheduleTitle", record["label"]),
            "duration": duration,
            "unit": property_value(pair, "unit", model.get("scheduleUnit", "days")),
            "geometry": record["geometry"],
        }
    if not activities:
        raise ValueError("Add a duration property to each activity in draw.io Edit Data.")
    units = {activity["unit"] for activity in activities.values()}
    if len(units) != 1:
        raise ValueError("Use one duration unit on the selected schedule page.")
    dependencies = []
    for record in page["edges"]:
        source, target = record["source"], record["target"]
        if source not in activities and target not in activities:
            continue
        if source not in activities or target not in activities:
            raise ValueError(record["id"] + ": every dependency endpoint needs a duration property.")
        pair = native[record["id"]]
        relation = property_value(pair, "relation", "FS").upper()
        lag = number(property_value(pair, "lag", "0"), record["id"] + ".lag")
        if relation != "FS" or lag != 0:
            raise ValueError(record["id"] + ": this workflow uses finish-to-start dependencies with zero lag.")
        dependencies.append({"id": record["id"], "source": source, "target": target,
                             "relation": relation, "lag": lag})
    start = number(start_override if start_override is not None else model.get("scheduleStart", "0"),
                   "scheduleStart")
    return activities, dependencies, native, start, next(iter(units))


def calculate(activities, dependencies, start):
    predecessors = {identifier: [] for identifier in activities}
    successors = {identifier: [] for identifier in activities}
    for edge in dependencies:
        predecessors[edge["target"]].append(edge["source"])
        successors[edge["source"]].append(edge["target"])
    remaining = {identifier: len(values) for identifier, values in predecessors.items()}
    ready = deque(identifier for identifier in activities if remaining[identifier] == 0)
    order = []
    while ready:
        identifier = ready.popleft()
        order.append(identifier)
        for child in successors[identifier]:
            remaining[child] -= 1
            if remaining[child] == 0:
                ready.append(child)
    if len(order) != len(activities):
        raise ValueError("A dependency cycle prevents scheduling: " +
                         ", ".join(identifier for identifier in activities if remaining[identifier]))
    values = [start] + [activity["duration"] for activity in activities.values()]
    scale = max(max(0, -value.as_tuple().exponent) for value in values)
    integer = max(max(1, len(value.as_tuple().digits) + value.as_tuple().exponent) for value in values)
    # The precision covers an exact sum of all source decimal durations and start.
    with localcontext() as context:
        context.prec = integer + scale + len(str(len(values))) + 2
        times = {}
        for identifier in order:
            duration = activities[identifier]["duration"]
            es = max((times[parent]["EF"] for parent in predecessors[identifier]), default=start)
            times[identifier] = {"ES": es, "EF": es + duration}
        finish = max(value["EF"] for value in times.values())
        for identifier in reversed(order):
            lf = min((times[child]["LS"] for child in successors[identifier]), default=finish)
            ls = lf - activities[identifier]["duration"]
            times[identifier].update(LS=ls, LF=lf, TF=ls - times[identifier]["ES"])
        critical_successors = {identifier: [] for identifier in activities}
        for edge in dependencies:
            source, target = edge["source"], edge["target"]
            edge["critical"] = (times[source]["TF"] == 0 and times[target]["TF"] == 0
                                and times[source]["EF"] == times[target]["ES"])
            if edge["critical"] and target not in critical_successors[source]:
                critical_successors[source].append(target)
        paths = []
        stack = [[identifier] for identifier in reversed(order)
                 if not predecessors[identifier] and times[identifier]["TF"] == 0]
        while stack:
            route = stack.pop()
            children = critical_successors[route[-1]]
            if children:
                stack.extend(route + [child] for child in reversed(children))
            elif not successors[route[-1]]:
                paths.append(route)
        return times, finish, finish - start, paths, order


def update_native(model, activities, dependencies, native, times, start, finish, unit):
    model.set("scheduleStart", decimal_text(start))
    model.set("scheduleUnit", unit)
    model.set("scheduleFinish", decimal_text(finish))
    for identifier, activity in activities.items():
        owner, cell = native[identifier]
        target = "value" if owner is cell else "label"
        owner.set("scheduleTitle", activity["title"])
        owner.set("duration", decimal_text(activity["duration"]))
        owner.set("unit", unit)
        for field, value in times[identifier].items():
            owner.set(field, decimal_text(value))
        critical = times[identifier]["TF"] == 0
        owner.set("critical", "true" if critical else "false")
        line = lambda first, second: first + " " + decimal_text(times[identifier][first]) + \
                                      "    " + second + " " + decimal_text(times[identifier][second])
        visible = "\n".join([
            activity["title"] + " · " + decimal_text(activity["duration"]) + " " + (unit[:-1] if activity["duration"] == 1 and unit in {"days", "hours", "weeks", "minutes", "seconds"} else unit),
            line("ES", "EF"), line("LS", "LF"),
            "TF " + decimal_text(times[identifier]["TF"]) +
            (" · Critical" if critical else " · Available float")
        ])
        owner.set(target, visible)
        put_style(cell, {"html": "0", "strokeColor": "#9F3825" if critical else "#5D706B",
                         "strokeWidth": "3" if critical else "1.5",
                         "dashed": "0" if critical else "1"})
    for edge in dependencies:
        owner, cell = native[edge["id"]]
        owner.set("relation", edge["relation"])
        owner.set("lag", decimal_text(edge["lag"]))
        owner.set("critical", "true" if edge["critical"] else "false")
        put_style(cell, {"strokeColor": "#9F3825" if edge["critical"] else "#5D706B",
                         "strokeWidth": "3" if edge["critical"] else "1.5",
                         "dashed": "0" if edge["critical"] else "1"})


def recalculate(source, output, reader, selector=None, start_override=None):
    root, _ = reader.load_container(source)
    chosen = reader.choose_pages(reader.page_catalog(root), [selector] if selector else None)
    if len(chosen) != 1:
        raise ValueError("Recalculate one schedule page at a time.")
    selected = chosen[0]
    model = reader.page_model(selected)
    activities, dependencies, native, start, unit = collect(model, selected, reader, start_override)
    times, finish, duration, paths, order = calculate(activities, dependencies, start)
    update_native(model, activities, dependencies, native, times, start, finish, unit)
    element = selected["element"]
    if reader.local_name(element.tag) != "mxGraphModel":
        for child in list(element):
            if reader.local_name(child.tag) == "mxGraphModel":
                element.remove(child)
        element.text = None
        element.append(model)
    output.parent.mkdir(parents=True, exist_ok=True)
    ET.ElementTree(root).write(output, encoding="utf-8", xml_declaration=True)
    report = {
        "format": "productive-ui.schedule.v1", "source": str(source), "output": str(output),
        "page": {key: selected[key] for key in ("index", "id", "name")},
        "relation": "FS", "lag": "0", "unit": unit, "start": decimal_text(start),
        "finish": decimal_text(finish), "duration": decimal_text(duration),
        "critical_paths": paths, "topological_order": order,
        "activities": [
            {**{key: value for key, value in activity.items() if key != "duration"},
             "duration": decimal_text(activity["duration"]),
             **{key: decimal_text(value) for key, value in times[identifier].items()},
             "critical": times[identifier]["TF"] == 0}
            for identifier, activity in activities.items()
        ],
        "dependencies": [{**edge, "lag": decimal_text(edge["lag"])} for edge in dependencies],
    }
    return report


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("--output", "-o", type=Path, required=True, help="A separate editable .drawio output.")
    parser.add_argument("--report", type=Path, help="Write exact decimal values and all critical paths as JSON.")
    parser.add_argument("--page", help="One zero-based index, id:ID, or name:NAME.")
    parser.add_argument("--start", help="Set the project start in the same unit as activity durations.")
    parser.add_argument("--reader", type=Path, default=Path(__file__).with_name("read-diagram.py"),
                        help=argparse.SUPPRESS)
    args = parser.parse_args(argv)
    try:
        if args.source.resolve() == args.output.resolve():
            raise ValueError("Choose a separate --output so the supplied native source remains available.")
        reader = load_reader(args.reader)
        report = recalculate(args.source, args.output, reader, args.page, args.start)
        rendered = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
        if args.report:
            args.report.parent.mkdir(parents=True, exist_ok=True)
            args.report.write_text(rendered, encoding="utf-8")
        else:
            sys.stdout.write(rendered)
    except (ValueError, OSError, ET.ParseError) as exc:
        print("schedule-drawio: " + str(exc), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
