#!/usr/bin/env python3
"""Read draw.io pages into source-labelled nodes, edges and groups.

Usage: read-diagram.py drawing.drawio --list
       read-diagram.py drawing.drawio --page all --output drawing.json
Only Python's standard library is required. The source file is never changed.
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


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("source", type=Path)
    parser.add_argument("--list", action="store_true", help="List page indexes, names and original ids.")
    parser.add_argument("--page", action="append", help="Zero-based INDEX, name:NAME, id:ID, or all. Repeat to select several.")
    parser.add_argument("--output", "-o", type=Path, help="Write JSON here; otherwise print JSON.")
    args = parser.parse_args(argv)
    try:
        result = read_diagram(args.source, args.page, args.list)
        rendered = json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
        if args.output:
            args.output.parent.mkdir(parents=True, exist_ok=True)
            args.output.write_text(rendered, encoding="utf-8")
        else:
            sys.stdout.write(rendered)
    except (DiagramError, OSError, UnicodeError, ValueError) as exc:
        print("read-diagram: " + str(exc), file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
