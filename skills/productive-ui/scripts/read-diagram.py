#!/usr/bin/env python3
"""Read draw.io, Excalidraw, Mermaid and PlantUML into traceable graph records.

Usage: read-diagram.py drawing.drawio --list
       read-diagram.py drawing.drawio --page all --output drawing.json
draw.io and Excalidraw source reading uses Python's standard library.
Native parsing/rendering uses optional official dependencies. Sources are unchanged.
"""
import argparse
import base64
import binascii
import html
from html.parser import HTMLParser
import json
import math
from pathlib import Path
import sys
from urllib.parse import unquote
import xml.etree.ElementTree as ET
import zlib


class DiagramError(ValueError):
    pass


def local_name(tag):
    return tag.rsplit("}", 1)[-1]


def children(element, name):
    return [child for child in element if local_name(child.tag) == name]


def xml_payload(value):
    """Decode the URI or attribute envelope, leaving inner XML escaping intact."""
    value = value.lstrip("\ufeff").strip()
    if value.startswith("<"):
        return value
    if value.lower().startswith("%3c"):
        return unquote(value, encoding="utf-8", errors="strict")
    if value.startswith("&lt;"):
        return html.unescape(value)
    raise DiagramError("Embedded diagram data is not XML or URL-encoded XML.")


def png_payload(data):
    """Read PNG text chunks; use their serialized lengths to skip image chunks."""
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise DiagramError("The file is not a PNG image.")
    position = 8
    while position + 12 <= len(data):
        size = int.from_bytes(data[position:position + 4], "big")
        kind = data[position + 4:position + 8]
        end = position + 8 + size
        if end + 4 > len(data):
            raise DiagramError("The PNG ends inside a chunk.")
        payload = data[position + 8:end]
        if kind in (b"tEXt", b"zTXt", b"iTXt"):
            keyword, separator, text = payload.partition(b"\0")
            if separator and keyword in (b"mxfile", b"mxGraphModel"):
                try:
                    if kind == b"zTXt":
                        if not text or text[0] != 0:
                            raise DiagramError("Unsupported PNG text compression method.")
                        text = zlib.decompress(text[1:])
                    elif kind == b"iTXt":
                        if len(text) < 2:
                            raise DiagramError("Incomplete PNG international text chunk.")
                        compressed, method = text[0], text[1]
                        rest = text[2:].split(b"\0", 2)
                        if len(rest) != 3:
                            raise DiagramError("Incomplete PNG international text fields.")
                        text = rest[2]
                        if compressed:
                            if method != 0:
                                raise DiagramError("Unsupported PNG text compression method.")
                            text = zlib.decompress(text)
                    encoding = "utf-8" if kind == b"iTXt" else "latin-1"
                    return xml_payload(text.decode(encoding))
                except (zlib.error, UnicodeError) as exc:
                    raise DiagramError("The embedded PNG diagram could not be decoded: " + str(exc)) from exc
        position = end + 4
        if kind == b"IEND":
            break
    raise DiagramError("No embedded draw.io diagram was found in the PNG text chunks.")


def load_container(path):
    path = Path(path)
    data = path.read_bytes()
    container = "xml"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        text = png_payload(data)
        container = "png"
    else:
        text = data.decode("utf-8-sig")
    try:
        root = ET.fromstring(text)
        if local_name(root.tag) == "svg":
            payload = root.get("content")
            if not payload:
                raise DiagramError("The SVG has no embedded draw.io content attribute.")
            root = ET.fromstring(xml_payload(payload))
            container = "svg"
    except ET.ParseError as exc:
        raise DiagramError("The diagram XML could not be parsed: " + str(exc)) from exc
    if local_name(root.tag) not in ("mxfile", "mxGraphModel"):
        raise DiagramError("Expected mxfile or mxGraphModel, got " + local_name(root.tag) + ".")
    return root, container


def page_catalog(root):
    if local_name(root.tag) == "mxGraphModel":
        return [{"index": 0, "id": None, "name": None, "element": root}]
    pages = [
        {"index": index, "id": page.get("id"), "name": page.get("name"), "element": page}
        for index, page in enumerate(children(root, "diagram"))
    ]
    if not pages:
        raise DiagramError("The mxfile contains no diagram pages.")
    return pages


def choose_pages(catalog, selectors):
    if not selectors:
        if len(catalog) == 1:
            return catalog
        names = ", ".join(str(p["index"]) + ": " + (p["name"] or p["id"] or "unnamed") for p in catalog)
        raise DiagramError("Choose pages explicitly with --page INDEX, name:NAME, id:ID, or all. Pages: " + names)
    chosen = []
    for selector in selectors:
        if selector == "all":
            matches = catalog
        elif selector.startswith("id:"):
            matches = [p for p in catalog if p["id"] == selector[3:]]
        elif selector.startswith("name:"):
            matches = [p for p in catalog if p["name"] == selector[5:]]
        elif selector.isdecimal():
            matches = [p for p in catalog if p["index"] == int(selector)]
        else:
            matches = [p for p in catalog if p["name"] == selector]
        if not matches:
            raise DiagramError("No page matches " + repr(selector) + ". Use --list.")
        if selector != "all" and len(matches) > 1:
            raise DiagramError("Page selection " + repr(selector) + " is ambiguous; use its index or id.")
        for page in matches:
            if page not in chosen:
                chosen.append(page)
    return chosen


def page_model(page):
    element = page["element"]
    if local_name(element.tag) == "mxGraphModel":
        return element
    plain = children(element, "mxGraphModel")
    if plain:
        return plain[0]
    value = (element.text or "").strip()
    if not value:
        raise DiagramError("Page " + str(page["index"]) + " has no model data.")
    try:
        if value.startswith("<"):
            decoded = value
        else:
            compressed = base64.b64decode("".join(value.split()), validate=True)
            decoded = unquote(zlib.decompress(compressed, -15).decode("utf-8"),
                              encoding="utf-8", errors="strict")
        model = ET.fromstring(decoded)
    except (binascii.Error, zlib.error, UnicodeError, ET.ParseError) as exc:
        raise DiagramError("Page " + str(page["index"]) + " could not be decoded: " + str(exc)) from exc
    if local_name(model.tag) != "mxGraphModel":
        raise DiagramError("Page " + str(page["index"]) + " does not contain an mxGraphModel.")
    return model


class LabelText(HTMLParser):
    formatting = {"b", "i", "em", "strong", "u", "s", "span", "font", "a", "small",
                  "big", "sub", "sup", "code", "pre", "div", "p", "br", "li", "ul",
                  "ol", "table", "tbody", "thead", "tr", "td", "th"}
    blocks = {"div", "p", "br", "li", "tr", "pre"}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)

    def handle_starttag(self, tag, attrs):
        if tag in self.blocks:
            self.parts.append("\n")
        elif tag not in self.formatting:
            self.parts.append(self.get_starttag_text())

    def handle_endtag(self, tag):
        if tag in self.blocks:
            self.parts.append("\n")
        elif tag not in self.formatting:
            self.parts.append("</" + tag + ">")

    def text(self):
        return "\n".join(line.strip() for line in "".join(self.parts).splitlines() if line.strip())


def plain_label(value, is_html):
    if not is_html:
        return value
    parser = LabelText()
    parser.feed(value)
    parser.close()
    return parser.text()


def style_values(raw):
    result = {}
    for item in raw.split(";"):
        if item:
            key, separator, value = item.partition("=")
            result[key] = value if separator else ""
    return result


def numeric(value):
    number = float(value)
    if not math.isfinite(number):
        raise DiagramError("Geometry contains a non-finite number: " + value)
    return int(number) if number.is_integer() else number


def geometry(cell):
    matches = children(cell, "mxGeometry")
    if not matches:
        return None
    node = matches[0]
    result = {}
    for key, value in node.attrib.items():
        if key in ("x", "y", "width", "height"):
            result[key] = numeric(value)
        elif key != "as":
            result[key] = value
    for child in node:
        kind = local_name(child.tag)
        if kind in ("mxPoint", "mxRectangle"):
            result[child.get("as", kind)] = {
                key: numeric(value) for key, value in child.attrib.items() if key != "as"
            }
        elif kind == "Array" and child.get("as") == "points":
            result["points"] = [
                {key: numeric(value) for key, value in point.attrib.items()}
                for point in children(child, "mxPoint")
            ]
    return result


def extract_page(page):
    model = page_model(page)
    roots = children(model, "root")
    if not roots:
        raise DiagramError("Page " + str(page["index"]) + " has no cell root.")
    records = []
    warnings = []
    for entry in roots[0]:
        wrapper = None
        if local_name(entry.tag) == "mxCell":
            cell = entry
        else:
            matches = children(entry, "mxCell")
            if not matches:
                warnings.append("Uninterpreted root element: " + local_name(entry.tag))
                continue
            wrapper, cell = entry, matches[0]
        source_id = cell.get("id") or (wrapper.get("id") if wrapper is not None else None)
        if source_id is None:
            raise DiagramError("A cell on page " + str(page["index"]) + " has no source id.")
        style = style_values(cell.get("style", ""))
        raw_label = wrapper.get("label", cell.get("value", "")) if wrapper is not None else cell.get("value", "")
        record = {
            "id": source_id, "label": plain_label(raw_label, style.get("html") == "1"),
            "label_raw": raw_label, "parent_id": cell.get("parent"),
            "visible": cell.get("visible") != "0", "style": style,
            "geometry": geometry(cell),
            "properties": {k: v for k, v in wrapper.attrib.items() if k not in ("id", "label")} if wrapper is not None else {}
        }
        if cell.get("edge") == "1":
            start, end = style.get("startArrow"), style.get("endArrow")
            record.update(kind="edge", source=cell.get("source"), target=cell.get("target"),
                          arrows={"start": start, "end": end})
            if start is None and end is None:
                record["direction"] = "unspecified"
            elif start not in (None, "none") and end not in (None, "none"):
                record["direction"] = "bidirectional"
            elif start not in (None, "none") and end == "none":
                record["direction"] = "reverse"
            elif end not in (None, "none") and start in (None, "none"):
                record["direction"] = "forward"
            elif start == "none" and end == "none":
                record["direction"] = "undirected"
            else:
                record["direction"] = "unspecified"
        else:
            record["kind"] = "node" if cell.get("vertex") == "1" else "structure"
        records.append(record)
    by_id = {}
    for record in records:
        if record["id"] in by_id:
            raise DiagramError("Duplicate source id on page " + str(page["index"]) + ": " + record["id"])
        by_id[record["id"]] = record
    root_ids = [r["id"] for r in records if r["parent_id"] is None and r["kind"] == "structure"]
    for record in records:
        parent = by_id.get(record["parent_id"])
        descendants = [r["id"] for r in records if r["parent_id"] == record["id"]]
        if record["kind"] == "structure":
            record["kind"] = "root" if record["id"] in root_ids else "layer"
        elif record["kind"] == "node" and parent and parent["kind"] == "edge":
            record["kind"] = "label"
            record["owner_id"] = parent["id"]
        elif record["kind"] == "node" and (
            descendants or "group" in record["style"] or
            record["style"].get("container") == "1" or
            record["style"].get("shape") == "swimlane" or "swimlane" in record["style"]
        ):
            record["kind"] = "group"
        if descendants:
            record["children"] = descendants
        ancestry, current = [], record
        while current["parent_id"] in by_id:
            if current["parent_id"] in ancestry:
                raise DiagramError("Cyclic parent relationship at source id " + record["id"])
            ancestry.append(current["parent_id"])
            current = by_id[current["parent_id"]]
            if not current["visible"]:
                record["visible"] = False
        record["ancestors"] = ancestry
        if record["parent_id"] is not None and record["parent_id"] not in by_id:
            warnings.append(record["id"] + ": missing parent " + record["parent_id"])
        if record["kind"] == "edge":
            for endpoint in ("source", "target"):
                if record[endpoint] is not None and record[endpoint] not in by_id:
                    warnings.append(record["id"] + ": missing " + endpoint + " " + record[endpoint])
        if record["properties"].get("placeholders") == "1" or record["style"].get("placeholders") == "1":
            warnings.append(record["id"] + ": placeholder label retained; resolve it from the supplied source context.")
    result = {key: page[key] for key in ("index", "id", "name")}
    result["canvas"] = {k: v for k, v in model.attrib.items() if k in ("pageWidth", "pageHeight", "pageScale", "background")}
    result["root_ids"] = root_ids
    for kind, plural in (("layer", "layers"), ("group", "groups"), ("node", "nodes"),
                         ("edge", "edges"), ("label", "labels")):
        result[plural] = [{k: v for k, v in record.items() if k != "kind"}
                          for record in records if record["kind"] == kind]
    result["warnings"] = warnings
    return result


def read_diagram(path, pages=None, list_only=False):
    root, container = load_container(path)
    catalog = page_catalog(root)
    result = {"format": "productive-ui.diagram.v1", "source": str(Path(path)),
              "container": container,
              "available_pages": [{k: p[k] for k in ("index", "id", "name")} for p in catalog]}
    if not list_only:
        selected = choose_pages(catalog, pages)
        result["selected_pages"] = [p["index"] for p in selected]
        result["pages"] = [extract_page(page) for page in selected]
    return result


# Native adapters use the author's complete text and official parser/renderer models.
# The original draw.io extractor remains available without optional dependencies.
_read_drawio = read_diagram


def source_text(path):
    return Path(path).read_bytes().decode("utf-8")


def empty_page():
    return {"index": 0, "id": None, "name": None, "nodes": [], "groups": [],
            "edges": [], "labels": [], "layers": [], "warnings": []}


def projected_result(path, container, text, pages):
    return {"format": "productive-ui.diagram.v1", "source": str(Path(path)),
            "container": container, "source_text": text, "status": "complete",
            "available_pages": [{k: p.get(k) for k in ("index", "id", "name")} for p in pages],
            "pages": pages, "diagnostics": []}


def selected_result(result, selectors, list_only):
    catalog = result["available_pages"]
    if list_only:
        result.pop("pages", None)
        return result
    selected = choose_pages(catalog, selectors)
    indexes = [p["index"] for p in selected]
    by_index = {p["index"]: p for p in result["pages"]}
    result["selected_pages"] = indexes
    result["pages"] = [by_index[index] for index in indexes]
    return result


def read_excalidraw(path):
    text = source_text(path)
    data = json.loads(text)
    if not isinstance(data, dict) or data.get("type") != "excalidraw" or not isinstance(data.get("elements"), list):
        raise DiagramError("Expected an Excalidraw scene with type=excalidraw and elements.")
    page, ids, virtual_groups = empty_page(), set(), {}
    supported = {"rectangle", "diamond", "ellipse", "text", "arrow", "line", "freedraw",
                 "image", "frame", "magicframe", "embeddable", "iframe"}
    diagnostics = []
    for element in data["elements"]:
        if not isinstance(element, dict) or not isinstance(element.get("id"), str) or not element["id"]:
            raise DiagramError("An Excalidraw element has no string id.")
        identifier = element["id"]
        if identifier in ids:
            raise DiagramError("Duplicate source id: " + identifier)
        ids.add(identifier)
        kind = element.get("type")
        record = {"id": identifier, "native_type": kind, "source_record": element,
                  "label": element.get("text", element.get("name", "")),
                  "label_raw": element.get("originalText", element.get("text", element.get("name", ""))),
                  "visible": not element.get("isDeleted", False),
                  "parent_id": element.get("frameId"), "group_ids": element.get("groupIds", []),
                  "geometry": {k: element[k] for k in ("x", "y", "width", "height", "angle", "points") if k in element}}
        for field in ("x", "y", "width", "height", "angle"):
            value = element.get(field, 0)
            if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value):
                raise DiagramError(identifier + ": invalid native geometry " + field)
        if kind not in supported:
            diagnostics.append({"code": "unsupported-excalidraw-element", "id": identifier,
                                "message": "Unknown element type " + repr(kind) + "; original record retained."})
        if kind in ("arrow", "line"):
            record.update(source=(element.get("startBinding") or {}).get("elementId"),
                          target=(element.get("endBinding") or {}).get("elementId"),
                          arrows={"start": element.get("startArrowhead"), "end": element.get("endArrowhead")},
                          start_binding=element.get("startBinding"), end_binding=element.get("endBinding"))
            page["edges"].append(record)
        elif kind == "text" and element.get("containerId"):
            record["owner_id"] = element["containerId"]
            page["labels"].append(record)
        elif kind in ("frame", "magicframe"):
            page["groups"].append(record)
        else:
            page["nodes"].append(record)
        for group_id in element.get("groupIds", []):
            virtual_groups.setdefault(group_id, []).append(identifier)
    for group_id, members in virtual_groups.items():
        page["groups"].append({"id": group_id, "native_type": "selection-group",
                               "virtual": True, "children": members, "visible": True,
                               "geometry_provenance": "membership only; no authored boundary"})
    for group in page["groups"]:
        if not group.get("virtual"):
            group["children"] = [e["id"] for e in data["elements"] if e.get("frameId") == group["id"]]
    result = projected_result(path, "excalidraw", text, [page])
    result["native_document"] = data
    result["diagnostics"] = diagnostics
    if diagnostics:
        result["status"] = "partial"
    return result


def run_native(request, module_root=None, screenshot=None):
    import subprocess
    import tempfile
    request = dict(request, module_root=str(module_root) if module_root else None,
                   screenshot=str(screenshot) if screenshot else None)
    with tempfile.TemporaryDirectory(prefix="pui-diagram-request-") as temporary:
        input_path, output_path = Path(temporary) / "request.json", Path(temporary) / "result.json"
        input_path.write_text(json.dumps(request, ensure_ascii=False, allow_nan=False), encoding="utf-8")
        helper = Path(__file__).with_name("read-diagram-native.mjs")
        completed = subprocess.run(["node", str(helper), str(input_path), str(output_path)],
                                   capture_output=True, text=True)
        if not output_path.exists():
            raise DiagramError("Native renderer did not produce a result: " + completed.stderr.strip())
        result = json.loads(output_path.read_text(encoding="utf-8"))
        result["process_exit_code"] = completed.returncode
        if completed.stderr:
            result["process_stderr"] = completed.stderr
        return result


def consume_native(result, native, render_dir=None):
    result.setdefault("runtime", {}).update(native.get("runtime", {}))
    result.setdefault("diagnostics", []).extend(native.get("diagnostics", []))
    if native.get("status") != "complete":
        result["status"] = native.get("status", "error")
    for page in native.get("pages", []):
        svg = page.pop("native_svg", None)
        if svg and render_dir:
            directory = Path(render_dir)
            directory.mkdir(parents=True, exist_ok=True)
            file = directory / ("page-" + str(page["index"]) + ".svg")
            file.write_text(svg, encoding="utf-8")
            page["rendered_svg"] = str(file)
        elif svg:
            page["native_svg"] = svg
    return native.get("pages", [])


def read_plantuml(path, jar, render_dir=None):
    import subprocess
    import tempfile
    if not jar:
        raise DiagramError("PlantUML requires --plantuml-jar pointing to an official PlantUML JAR.")
    text = source_text(path)
    with tempfile.TemporaryDirectory(prefix="pui-plantuml-") as temporary:
        model = Path(temporary) / "model.xml"
        rendered = Path(render_dir) if render_dir else Path(temporary) / "rendered"
        helper = Path(__file__).with_name("ReadPlantuml.java")
        completed = subprocess.run(["java", "--class-path", str(Path(jar).resolve()), str(helper),
                                    str(Path(path).resolve()), str(model), str(rendered)],
                                   capture_output=True, text=True)
        if not model.exists():
            raise DiagramError("Official PlantUML model bridge failed: " + completed.stderr.strip())
        root = ET.parse(model).getroot()
        pages, diagnostics = [], []
        status = "complete"
        for native_page in root.findall("page"):
            page = empty_page()
            page.update(index=int(native_page.get("index")), name=native_page.get("description"),
                        native_type=native_page.get("model"), native_status=native_page.get("status"))
            if page["native_status"] != "complete":
                status = "error" if page["native_status"] == "error" else "unsupported"
                diagnostics.append({"code": "plantuml-" + page["native_status"], "page": page["index"],
                                    "message": native_page.findtext("diagnostic", "")})
                for error in native_page.findall("error"):
                    diagnostics.append({"code": "plantuml-syntax-error", "page": page["index"], "source_line": error.get("source_line"), "message": error.findtext("message", ""), "source_line_text": error.findtext("source_line_text", "")})
            if native_page.get("semantic_model") == "sequence":
                def event_record(item):
                    value = dict(item.attrib)
                    for child in item:
                        if child.tag == "label":
                            value["label_lines"] = [line.text or "" for line in child.findall("line")]
                            value["label"] = "\n".join(value["label_lines"])
                        elif child.tag == "note":
                            value.setdefault("notes", []).append(event_record(child))
                        elif child.tag == "participant":
                            value.setdefault("participants", []).append(child.text)
                        else:
                            value[child.tag] = child.text
                    return value
                page["sequence"] = {"events": [event_record(item) for item in native_page.findall("event")]}
                page["warnings"].extend(item.text for item in native_page.findall("warning") if item.text)
            for item in native_page:
                if item.tag not in ("node", "group", "edge"):
                    continue
                record = dict(item.attrib)
                record["visible"] = item.get("visible") == "true"
                record["label_lines"] = [line.text or "" for line in item.findall("label/line")]
                record["label"] = "\n".join(record["label_lines"])
                record["label_provenance"] = "official native model; original complete source_text retained"
                record["body_lines"] = [line.text or "" for line in item.findall("body/line")]
                if item.find("stereotype") is not None:
                    record["stereotype"] = item.findtext("stereotype")
                if item.tag != "edge":
                    record["source_id"] = item.get("alias")
                    record["id_origin"] = "source-alias" if "sequence" in page else "native-qualified-name"
                else:
                    record["arrows"] = {"start": item.get("decor2"), "end": item.get("decor1")}
                    record["native_code_line"] = item.findtext("native_code_line")
                page[{"node": "nodes", "group": "groups", "edge": "edges"}[item.tag]].append(record)
            if "sequence" in page:
                page["sequence"]["participants"] = page["nodes"]
                events = page["sequence"]["events"]
                page["sequence"]["coverage"] = {"status": "partial" if any(e.get("projection") == "unavailable" for e in events) else "complete",
                                                "events": len(events), "projected": sum(e.get("projection") != "unavailable" for e in events)}
                if page["sequence"]["coverage"]["status"] == "partial":
                    page["native_status"] = "partial"
                    status = "partial"
                for event in page["sequence"]["events"]:
                    if event.get("kind") in ("Message", "MessageExo"):
                        page["edges"].append({
                            "id": "event:" + event["index"], "id_origin": "sequence-order",
                            "source": event.get("source"), "target": event.get("target"),
                            "label": event.get("label", ""), "visible": True, "source_record": event
                        })
            for group in page["groups"]:
                group["children"] = [r["id"] for r in page["nodes"] + page["groups"] if r.get("parent_id") == group["id"]]
            svg_path = Path(native_page.get("svg"))
            page["native_svg"] = source_text(svg_path)
            if render_dir:
                page["rendered_svg"] = str(svg_path)
            pages.append(page)
        if not pages:
            raise DiagramError("PlantUML source contains no diagram blocks.")
        result = projected_result(path, "plantuml", text, pages)
        result.update(status=status, diagnostics=diagnostics,
                      runtime={"renderer": {"name": "PlantUML", "version": root.get("version")},
                               "process_exit_code": completed.returncode, "process_stderr": completed.stderr})
        return result


def overlaps(a, b, tolerance=1):
    return (min(a["x"] + a["width"], b["x"] + b["width"]) - max(a["x"], b["x"]) > tolerance and
            min(a["y"] + a["height"], b["y"] + b["height"]) - max(a["y"], b["y"]) > tolerance)


def contains(outer, inner, tolerance=2):
    return (inner["x"] >= outer["x"] - tolerance and inner["y"] >= outer["y"] - tolerance and
            inner["x"] + inner["width"] <= outer["x"] + outer["width"] + tolerance and
            inner["y"] + inner["height"] <= outer["y"] + outer["height"] + tolerance)


def route_intersects(route, bounds, inset=2):
    return any(bounds["x"] + inset < p["x"] < bounds["x"] + bounds["width"] - inset and
               bounds["y"] + inset < p["y"] < bounds["y"] + bounds["height"] - inset
               for p in route.get("points", []))


def review_page(page):
    if page.get("quadrant"):
        return {"status": "partial", "findings": [], "coverage": {"status": "partial", "method": "Official quadrant render model; inspect at intended publication size.", "not_checked": ["point and label overlap", "axis readability", "contrast", "clipping", "source-normalized coordinate interpretation"]}}
    if page.get("native_status", page.get("semantic_status", "complete")) != "complete":
        return {"status": "unavailable", "findings": None, "coverage": {"status": "unavailable", "reason": "Native semantic model was rejected or is unsupported; no geometry verdict is issued."}}
    findings = []
    def finding(code, identifiers, message):
        findings.append({"code": code, "ids": identifiers, "message": message})
    records = [r for kind in ("nodes", "groups", "edges", "labels", "layers") for r in page.get(kind, [])]
    by_id = {r["id"]: r for r in records}
    known = set(by_id) | set(page.get("root_ids", []))
    for record in records:
        if not record.get("visible", True):
            continue
        for field in ("parent_id", "owner_id", "source", "target"):
            reference = record.get(field)
            if reference is not None and reference not in known:
                finding("missing-reference", [record["id"], reference], field + " references an absent id.")
        original = record.get("source_record", {})
        for bound in original.get("boundElements") or []:
            reference = bound.get("id")
            if reference not in known:
                finding("missing-binding", [record["id"], reference], "Native boundElements references an absent id.")
        if original.get("type") == "text" and original.get("containerId") in by_id:
            owner = by_id[original["containerId"]].get("source_record", {})
            if not any(x.get("id") == record["id"] for x in owner.get("boundElements") or []):
                finding("nonreciprocal-binding", [record["id"], original["containerId"]],
                        "Text containerId is missing its reciprocal boundElements entry.")
    visible = lambda r: r.get("visible", True)
    nodes = [r for r in page.get("nodes", []) if visible(r)]
    groups = [r for r in page.get("groups", []) if visible(r) and not r.get("virtual")]
    labels = [r for r in page.get("labels", []) if visible(r)]
    edges = [r for r in page.get("edges", []) if visible(r)]
    measured_nodes = [r for r in nodes if r.get("rendered_bounds")]
    measured_groups = [r for r in groups if r.get("rendered_bounds")]
    measured_labels = [r for r in labels if r.get("rendered_bounds")]
    measured_edges = [r for r in edges if r.get("rendered_route")]
    for index, first in enumerate(measured_nodes):
        for second in measured_nodes[index + 1:]:
            if overlaps(first["rendered_bounds"], second["rendered_bounds"]):
                finding("node-overlap", [first["id"], second["id"]], "Native axis-aligned bounds overlap by more than 1 px.")
    for record in measured_nodes:
        if record.get("rendered_label_bounds") and not contains(record["rendered_bounds"], record["rendered_label_bounds"]):
            finding("label-outside-node", [record["id"]], "Rendered label extends beyond its node bounds by more than 2 px.")
    for label in measured_labels:
        owner = by_id.get(label.get("owner_id"))
        if owner in nodes and owner.get("rendered_bounds") and not contains(owner["rendered_bounds"], label["rendered_bounds"]):
            finding("bound-label-outside-node", [label["id"], owner["id"]], "Rendered bound text extends beyond the owning node.")
    for group in measured_groups:
        for child in nodes + groups:
            if child.get("parent_id") == group["id"] and child.get("rendered_bounds") and not contains(group["rendered_bounds"], child["rendered_bounds"]):
                finding("child-outside-group", [child["id"], group["id"]], "Child bounds extend beyond the native group boundary.")
    for edge in measured_edges:
        for node in measured_nodes:
            if node["id"] not in (edge.get("source"), edge.get("target")) and route_intersects(edge["rendered_route"], node["rendered_bounds"]):
                finding("edge-through-node", [edge["id"], node["id"]], "Sampled native route enters an unrelated node's interior.")
        for label in measured_labels:
            if label.get("owner_id") != edge["id"] and route_intersects(edge["rendered_route"], label["rendered_bounds"]):
                finding("edge-through-label", [edge["id"], label["id"]], "Sampled native route enters another relationship's label.")
    coverage = {
        "node_bounds": {"measured": len(measured_nodes), "expected": len(nodes)},
        "group_bounds": {"measured": len(measured_groups), "expected": len(groups)},
        "bound_label_bounds": {"measured": len(measured_labels), "expected": len(labels)},
        "edge_routes": {"measured": len(measured_edges), "expected": len(edges)},
        "method": "Native axis-aligned bounds; 1 px overlap / 2 px containment tolerance. Native SVG routes sampled at <=2 px except explicit capped paths.",
        "not_checked": ["perceptual readability", "line-line crossings", "occlusion and clipping masks", "contrast", "nonrectangular silhouette intersection"]
    }
    for name, expected in (("nodes", nodes), ("groups", groups), ("labels", labels), ("edges", edges)):
        key = "rendered_route" if name == "edges" else "rendered_bounds"
        coverage["unmeasured_" + name] = [r["id"] for r in expected if not r.get(key)]
    unmeasured = any(c["measured"] != c["expected"] for c in coverage.values() if isinstance(c, dict) and "measured" in c)
    coverage["status"] = "partial" if unmeasured else "measured"
    return {"status": "findings" if findings else "partial" if unmeasured else "no-findings-in-measured-checks",
            "findings": findings, "coverage": coverage, "source_warnings": page.get("warnings", [])}


def read_diagram(path, pages=None, list_only=False, *, format="auto", review=False,
                 render_dir=None, rendered_svg=None, module_root=None, plantuml_jar=None, screenshot=None, editorial_map=None):
    path = Path(path)
    if format == "auto":
        format = {".excalidraw": "excalidraw", ".json": "excalidraw", ".mmd": "mermaid",
                  ".mermaid": "mermaid", ".puml": "plantuml", ".plantuml": "plantuml",
                  ".html": "html", ".htm": "html"}.get(path.suffix.lower(), "drawio")
    if format == "drawio":
        result = _read_drawio(path, pages, list_only)
        result.update(status="complete", diagnostics=[])
        if result["container"] != "png":
            result["source_text"] = source_text(path)
        else:
            result["embedded_source_text"] = png_payload(path.read_bytes())
    elif format == "excalidraw":
        result = selected_result(read_excalidraw(path), pages, list_only)
    elif format == "plantuml":
        result = selected_result(read_plantuml(path, plantuml_jar, render_dir), pages, list_only)
    elif format == "mermaid":
        text = source_text(path)
        result = projected_result(path, "mermaid", text, [])
        native = run_native({"format": format, "source_text": text}, module_root, screenshot)
        result["pages"] = consume_native(result, native, render_dir)
        result["available_pages"] = [{k: p.get(k) for k in ("index", "id", "name")} for p in result["pages"]]
        if result["pages"]:
            result = selected_result(result, pages, list_only)
    elif format in ("html", "svg"):
        text = source_text(path)
        mapping = json.loads(Path(editorial_map).read_text(encoding="utf-8")) if editorial_map else {}
        result = projected_result(path, format, text, [])
        result["editorial_map"] = mapping
        native = run_native({"format": format, "source_text": text,
                             "source_path": str(path.resolve()), "editorial_map": mapping},
                            module_root, screenshot)
        result["pages"] = consume_native(result, native, render_dir)
        result["available_pages"] = [{k: p.get(k) for k in ("index", "id", "name")} for p in result["pages"]]
        if result["pages"]:
            result = selected_result(result, pages, list_only)
    else:
        raise DiagramError("Unknown format " + repr(format))
    if list_only:
        return result
    if rendered_svg and (format != "drawio" or len(result.get("pages", [])) != 1):
        raise DiagramError("--rendered-svg requires exactly one selected draw.io page.")
    if review or render_dir:
        for index, page in enumerate(result.get("pages", [])):
            request = None
            if format == "excalidraw":
                request = {"format": format, "source_text": result["source_text"], "page": page}
            elif format == "plantuml" and review and page.get("native_status") == "complete":
                request = {"format": format, "svg": page["native_svg"], "page": page}
            elif format == "drawio" and rendered_svg:
                request = {"format": format, "svg": source_text(rendered_svg), "page": page}
            if request:
                native = run_native(request, module_root, screenshot)
                rendered_pages = consume_native(result, native, render_dir)
                if rendered_pages:
                    result["pages"][index] = rendered_pages[0]
        if format == "drawio" and not rendered_svg:
            result["diagnostics"].append({"code": "native-svg-required",
                "message": "Source geometry is retained. Export the selected page with draw.io and pass --rendered-svg to measure actual geometry."})
    if review:
        result["review"] = {str(page["index"]): review_page(page) for page in result.get("pages", [])}
        if result["status"] == "complete" and any(r["coverage"].get("status") == "partial" for r in result["review"].values()):
            result["status"] = "partial"
    return result

def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("source", type=Path)
    parser.add_argument("--list", action="store_true", help="List page indexes, names and original ids.")
    parser.add_argument("--page", action="append", help="Zero-based INDEX, name:NAME, id:ID, or all; repeat to select several.")
    parser.add_argument("--format", choices=("auto", "drawio", "excalidraw", "mermaid", "plantuml", "html", "svg"), default="auto")
    parser.add_argument("--review", action="store_true", help="Review references and native rendered geometry; report unmeasured checks.")
    parser.add_argument("--render-dir", type=Path, help="Retain actual native SVG exports in this directory.")
    parser.add_argument("--rendered-svg", type=Path, help="Native draw.io SVG for exactly one selected source page.")
    parser.add_argument("--module-root", type=Path, help="Directory with node_modules containing official renderers, esbuild and Playwright.")
    parser.add_argument("--plantuml-jar", type=Path, help="Official PlantUML JAR; Java source-file mode is required.")
    parser.add_argument("--screenshot", type=Path, help="Retain the actual Chromium consumer screenshot.")
    parser.add_argument("--editorial-map", type=Path, help="Authored HTML/SVG ids, selectors and explicit relationships as JSON.")
    parser.add_argument("--output", "-o", type=Path, help="Write JSON here; otherwise print JSON.")
    args = parser.parse_args(argv)
    try:
        result = read_diagram(args.source, args.page, args.list, format=args.format, review=args.review,
                              render_dir=args.render_dir, rendered_svg=args.rendered_svg, module_root=args.module_root,
                              plantuml_jar=args.plantuml_jar, screenshot=args.screenshot, editorial_map=args.editorial_map)
        rendered = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(rendered, encoding="utf-8")
        else:
            sys.stdout.write(rendered)
    except (DiagramError, OSError, UnicodeError, ValueError) as exc:
        print("read-diagram: " + str(exc), file=sys.stderr)
        return 2
    if result.get("status") == "error":
        return 2
    if result.get("status") in ("unsupported", "partial"):
        return 3
    if any(r["findings"] for r in result.get("review", {}).values()):
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
