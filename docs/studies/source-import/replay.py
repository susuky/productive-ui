#!/usr/bin/env python3
"""Replay the source-import study. Fixture-specific layout, not a layout engine.

Run from the repository with a Python that has the already installed Playwright
and Pillow packages. The installed read-diagram.py itself uses only the stdlib.
"""
import base64
from datetime import datetime, timezone
import html
import json
from pathlib import Path
import subprocess
import sys
import textwrap
from urllib.parse import quote
import xml.etree.ElementTree as ET
import zlib

ROOT = Path(__file__).resolve().parents[3]
STUDY = Path(__file__).resolve().parent
EVIDENCE = ROOT / "evidence/v08/capabilities-17/source-import"
READER = ROOT / "skills/productive-ui/scripts/read-diagram.py"
SOURCE = STUDY / "source/workshop.drawio"


def now():
    return datetime.now(timezone.utc).isoformat()


def write_json(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def run_reader(path, *args, expected=0):
    result = subprocess.run([sys.executable, str(READER), str(path), *args],
                            capture_output=True, text=True)
    case = {"source": str(path.relative_to(ROOT)), "arguments": list(args),
            "exit_code": result.returncode, "stdout": result.stdout, "stderr": result.stderr}
    TESTS.append(case)
    if result.returncode != expected:
        raise AssertionError(case)
    return json.loads(result.stdout) if expected == 0 else result.stderr


def escape(value):
    return html.escape(str(value), quote=True)


def text_lines(text, x, y, *, size=22, fill="#193343", anchor="middle", width=250, weight=500):
    lines = textwrap.wrap(text, width=max(8, int(width / (size * .53))),
                          break_long_words=False, break_on_hyphens=False) or [""]
    start = y - (len(lines) - 1) * size * .63
    return '<text x="' + str(x) + '" y="' + str(start) + '" text-anchor="' + anchor +         '" fill="' + fill + '" font-size="' + str(size) + '" font-weight="' + str(weight) + '">' +         "".join('<tspan x="' + str(x) + '" dy="' + ("0" if i == 0 else str(size * 1.26)) + '">' +
                escape(line) + '</tspan>' for i, line in enumerate(lines)) + '</text>'


# Every position is an editorial choice for this named source and destination.
# IDs, labels, group membership, endpoints and arrows come from the extracted JSON.
LAYOUTS = {
    ("intake", "document"): {
        "size": (800, 1090),
        "groups": {"front": (32, 156, 736, 395), "workshop": (32, 578, 390, 472)},
        "nodes": {"request": (78, 222, 270, 70), "check": (78, 402, 270, 70),
                  "clarify": (470, 402, 270, 70), "booked": (78, 632, 270, 70),
                  "repair": (78, 786, 270, 70), "ready": (78, 940, 270, 70)},
        "edges": {
            "i1": ([(213, 292), (213, 402)], (235, 351, "start", 180)),
            "i2": ([(348, 424), (470, 424)], (409, 394, "middle", 180)),
            "i3": ([(605, 472), (605, 524), (385, 524), (385, 449), (348, 449)], (493, 506, "middle", 205)),
            "i4": ([(213, 472), (213, 632)], (235, 583, "start", 160)),
            "i5": ([(213, 702), (213, 786)], (235, 751, "start", 170)),
            "i6": ([(213, 856), (213, 940)], (235, 905, "start", 150))
        }
    },
    ("collection", "document"): {
        "size": (800, 1000),
        "groups": {"desk": (32, 156, 410, 806), "bench": (480, 410, 288, 200)},
        "nodes": {"ready-item": (82, 230, 270, 70), "confirm": (82, 430, 270, 70),
                  "handover": (82, 630, 270, 70), "closed": (82, 830, 270, 70),
                  "reopen": (504, 490, 240, 70)},
        "edges": {
            "c1": ([(217, 300), (217, 430)], (239, 370, "start", 180)),
            "c2": ([(217, 500), (217, 630)], (239, 569, "start", 150)),
            "c3": ([(217, 700), (217, 830)], (239, 769, "start", 150)),
            "c4": ([(352, 465), (470, 465), (470, 525), (504, 525)], (414, 440, "middle", 130)),
            "c5": ([(744, 525), (780, 525), (780, 265), (352, 265)], (620, 245, "middle", 230))
        }
    },
    ("intake", "slide"): {
        "size": (1600, 900),
        "groups": {"front": (48, 210, 584, 580), "workshop": (660, 210, 892, 350)},
        "nodes": {"request": (80, 294, 224, 100), "check": (376, 294, 224, 100),
                  "clarify": (376, 610, 224, 100), "booked": (692, 294, 240, 100),
                  "repair": (992, 294, 240, 100), "ready": (1292, 294, 228, 100)},
        "edges": {
            "i1": ([(304, 344), (376, 344)], (340, 278, "middle", 155)),
            "i2": ([(448, 394), (448, 610)], (476, 512, "start", 150)),
            "i3": ([(376, 660), (340, 660), (340, 370), (376, 370)], (316, 551, "end", 150)),
            "i4": ([(600, 344), (692, 344)], (646, 278, "middle", 155)),
            "i5": ([(932, 344), (992, 344)], (962, 278, "middle", 165)),
            "i6": ([(1232, 344), (1292, 344)], (1262, 278, "middle", 155))
        }
    },
    ("collection", "slide"): {
        "size": (1600, 900),
        "groups": {"desk": (48, 216, 1504, 315), "bench": (684, 583, 600, 219)},
        "nodes": {"ready-item": (80, 300, 280, 110), "confirm": (480, 300, 280, 110),
                  "handover": (880, 300, 280, 110), "closed": (1280, 300, 240, 110),
                  "reopen": (840, 644, 280, 100)},
        "edges": {
            "c1": ([(360, 355), (480, 355)], (420, 464, "middle", 190)),
            "c2": ([(760, 355), (880, 355)], (820, 464, "middle", 170)),
            "c3": ([(1160, 355), (1280, 355)], (1220, 464, "middle", 170)),
            "c4": ([(620, 410), (620, 694), (840, 694)], (646, 573, "start", 170)),
            "c5": ([(980, 744), (980, 846), (32, 846), (32, 355), (80, 355)], (550, 827, "middle", 260))
        }
    }
}


def render(page, destination):
    layout = LAYOUTS[(page["id"], destination)]
    width, height = layout["size"]
    slide = destination == "slide"
    assert set(layout["nodes"]) == {n["id"] for n in page["nodes"]}
    assert set(layout["groups"]) == {n["id"] for n in page["groups"]}
    assert set(layout["edges"]) == {n["id"] for n in page["edges"]}
    assert not page["labels"], "This fixture has edge values; attached labels need an explicit editorial placement."
    font = 26 if slide else 22
    edgefont = 22 if slide else 17
    parts = [
        '<svg xmlns="http://www.w3.org/2000/svg" width="' + str(width) + '" height="' + str(height) +
        '" viewBox="0 0 ' + str(width) + ' ' + str(height) +
        '" role="img" aria-labelledby="title description" data-source-page="' + escape(page["id"]) + '">',
        '<title id="title">' + escape(page["name"]) + '</title>',
        '<desc id="description">' + escape("Repair Room workflow. " + "; ".join(
            next(n["label"] for n in page["nodes"] if n["id"] == e["source"]) +
            " — " + e["label"] + " → " +
            next(n["label"] for n in page["nodes"] if n["id"] == e["target"]) for e in page["edges"])) + '</desc>',
        '<defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#355f76"/></marker></defs>',
        '<style>text{font-family:Arial,Helvetica,sans-serif} .edge{fill:none;stroke:#355f76;stroke-width:' + ('3' if slide else '2.5') + ';stroke-linejoin:round}</style>',
        '<rect width="100%" height="100%" fill="#fffdf8"/>',
        text_lines("REPAIR ROOM / HANDOFF GUIDE", 64 if slide else 32, 60 if slide else 42,
                   size=18 if slide else 13, anchor="start", width=900, weight=700, fill="#b24b28"),
        text_lines(page["name"], 64 if slide else 32, 137 if slide else 98,
                   size=54 if slide else 36, anchor="start", width=1400 if slide else 730, weight=700)
    ]
    for group in page["groups"]:
        x, y, w, h = layout["groups"][group["id"]]
        warm = group["label"] == "Workshop"
        parts.append('<g data-source-id="' + escape(group["id"]) + '"><rect x="' + str(x) + '" y="' + str(y) +
                     '" width="' + str(w) + '" height="' + str(h) + '" rx="16" fill="' +
                     ('#f3e9dc' if warm else '#eaf2f5') + '" stroke="' +
                     ('#dac8b0' if warm else '#c7d9e1') + '"/>' +
                     text_lines(group["label"], x + 24, y + (38 if slide else 34),
                                size=24 if slide else 20, anchor="start", width=w - 48, weight=700) + '</g>')
    for edge in page["edges"]:
        points, label = layout["edges"][edge["id"]]
        assert edge["direction"] == "forward"
        assert edge["source"] in layout["nodes"] and edge["target"] in layout["nodes"]
        path = "M " + " L ".join(str(x) + " " + str(y) for x, y in points)
        parts.append('<g data-source-id="' + escape(edge["id"]) + '" data-source="' +
                     escape(edge["source"]) + '" data-target="' + escape(edge["target"]) +
                     '"><path class="edge" d="' + path + '" marker-end="url(#arrow)"/>' +
                     text_lines(edge["label"], label[0], label[1], size=edgefont,
                                anchor=label[2], width=label[3], fill="#35536a") + '</g>')
    for node in page["nodes"]:
        x, y, w, h = layout["nodes"][node["id"]]
        focus = node["id"] == "repair"
        branch = node["id"] in ("clarify", "reopen")
        parts.append('<g data-source-id="' + escape(node["id"]) + '" data-parent-id="' +
                     escape(node["parent_id"]) + '"><rect x="' + str(x) + '" y="' + str(y) +
                     '" width="' + str(w) + '" height="' + str(h) +
                     '" rx="10" stroke="' + ('#b35a37' if branch else '#193343') +
                     '" stroke-width="2" fill="' + ('#193343' if focus else '#fff1e6' if branch else '#fffdf8') + '"/>' +
                     text_lines(node["label"], x + w / 2, y + h / 2 + font * .34,
                                size=font, width=w - 26, weight=600,
                                fill="#ffffff" if focus else "#193343") + '</g>')
    parts.append(text_lines("SOURCE PAGE " + str(page["index"]) + "  ·  " + page["id"],
                            width - 32, height - 18, size=12 if not slide else 16,
                            anchor="end", width=700, fill="#62717a"))
    parts.append('</svg>')
    return "\n".join(parts)


def semantic_inventory(page):
    return {
        "page_id": page["id"], "page_name": page["name"],
        "nodes": [{"id": n["id"], "label": n["label"], "parent_id": n["parent_id"]} for n in page["nodes"]],
        "groups": [{"id": g["id"], "label": g["label"], "children": g["children"]} for g in page["groups"]],
        "edges": [{"id": e["id"], "label": e["label"], "source": e["source"], "target": e["target"],
                   "direction": e["direction"]} for e in page["edges"]]
    }


TESTS = []
def main():
    started = now()
    EVIDENCE.mkdir(parents=True, exist_ok=True)
    (STUDY / "extracted").mkdir(exist_ok=True)
    (STUDY / "document").mkdir(exist_ok=True)
    (STUDY / "slides").mkdir(exist_ok=True)
    original = SOURCE.read_text(encoding="utf-8")
    catalog = run_reader(SOURCE, "--list")
    assert [p["id"] for p in catalog["available_pages"]] == ["intake", "collection"]
    assert "Choose pages explicitly" in run_reader(SOURCE, expected=2)
    extracted = run_reader(SOURCE, "--page", "all")
    assert extracted["selected_pages"] == [0, 1]
    write_json(STUDY / "extracted/all.json", extracted)
    selected = run_reader(SOURCE, "--page", "id:collection", "--page", "name:Workshop intake")
    assert selected["selected_pages"] == [1, 0]
    assert "No page matches" in run_reader(SOURCE, "--page", "name:Absent", expected=2)
    for page in extracted["pages"]:
        run_reader(SOURCE, "--page", str(page["index"]))
        write_json(STUDY / ("extracted/" + page["id"] + ".json"), {
            **{k: v for k, v in extracted.items() if k != "pages"},
            "selected_pages": [page["index"]], "pages": [page]
        })
        for dest, folder in (("document", "document"), ("slide", "slides")):
            (STUDY / folder / (page["id"] + ".svg")).write_text(render(page, dest), encoding="utf-8")
    # Compressed draw.io page bodies use encodeURIComponent, raw DEFLATE, Base64.
    compressed_root = ET.fromstring(original)
    for diagram in compressed_root:
        model = diagram.find("mxGraphModel")
        encoded = quote(ET.tostring(model, encoding="unicode"), safe="~()*!.'").encode("utf-8")
        compressor = zlib.compressobj(wbits=-15)
        payload = compressor.compress(encoded) + compressor.flush()
        diagram.remove(model)
        diagram.text = base64.b64encode(payload).decode("ascii")
    compressed = ET.tostring(compressed_root, encoding="unicode")
    compressed_path = STUDY / "source/workshop-compressed.drawio"
    compressed_path.write_text(compressed, encoding="utf-8")
    assert run_reader(compressed_path, "--page", "all")["pages"] == extracted["pages"]
    svg = (STUDY / "document/intake.svg").read_text(encoding="utf-8")
    embedded = svg.replace("<svg ", '<svg content="' + escape(compressed) + '" ', 1)
    svg_path = STUDY / "source/workshop.drawio.svg"
    svg_path.write_text(embedded, encoding="utf-8")
    assert run_reader(svg_path, "--page", "all")["pages"] == extracted["pages"]
    # Read a bare graph as a valid one-page document.
    bare = STUDY / "source/single-page.xml"
    bare.write_text(ET.tostring(ET.fromstring(original).find("diagram/mxGraphModel"), encoding="unicode"), encoding="utf-8")
    assert len(run_reader(bare)["pages"][0]["nodes"]) == 6
    # Actual renderer run creates the PNG artifacts, then Pillow adds the standard
    # draw.io text metadata. No source graph cells are edited.
    document_html = """<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Repair Room — source import</title><style>
*{box-sizing:border-box}body{margin:0;background:#e8e9e7;color:#193343;font:18px/1.55 Arial,sans-serif}
header{max-width:880px;margin:auto;padding:38px 40px 24px}h1{font-size:30px;line-height:1.2;margin:0 0 12px}
p{margin:0 0 12px}a{color:#244e68;text-underline-offset:3px}nav{display:flex;gap:18px;flex-wrap:wrap}
main{max-width:880px;margin:auto;padding:0 40px 40px}figure{margin:0 0 32px;background:#fffdf8;border:1px solid #c9d0d3}
img{display:block;width:100%;height:auto}figcaption{padding:16px 24px;font-size:16px}
@media(max-width:600px){header{padding:24px 20px}main{padding:0 0 20px}figure{overflow-x:auto}
img{width:800px;max-width:none}figcaption{position:sticky;left:0;width:calc(100vw - 2px);padding:14px 20px}}
</style><header><h1>Repair Room handoff</h1><p>Two original draw.io pages, reflowed for a document and a 16:9 presentation.</p>
<nav><a href="source/workshop.drawio" download>Original source</a><a href="extracted/all.json">Extracted content</a><a href="content-changes.json">Content changes</a><a href="README.md">Operation record</a></nav></header><main>
<figure><img src="document/intake.svg" alt="Workshop intake: requests, missing details, booking, repair and collection readiness."><figcaption><a href="slides/intake.svg">16:9 SVG</a> · <a href="slides/intake.png" download>PNG</a> · Source page 0, intake</figcaption></figure>
<figure><img src="document/collection.svg" alt="Collection and recovery: accepted collection, handover, closure, or a repair loop."><figcaption><a href="slides/collection.svg">16:9 SVG</a> · <a href="slides/collection.png" download>PNG</a> · Source page 1, collection</figcaption></figure></main></html>"""
    (STUDY / "index.html").write_text(document_html, encoding="utf-8")
    from playwright.sync_api import sync_playwright
    from PIL import Image
    from PIL.PngImagePlugin import PngInfo
    browser_log = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
        context = browser.new_context(viewport={"width": 1600, "height": 900}, device_scale_factor=1)
        page = context.new_page()
        page.on("pageerror", lambda error: browser_log.append(str(error)))
        for item in extracted["pages"]:
            page.goto((STUDY / "slides" / (item["id"] + ".svg")).as_uri())
            page.screenshot(path=str(STUDY / "slides" / (item["id"] + ".png")))
            assert page.locator("svg").get_attribute("width") == "1600"
        page.set_viewport_size({"width": 800, "height": 1090})
        page.goto((STUDY / "document/intake.svg").as_uri())
        page.screenshot(path=str(EVIDENCE / "intake-document.png"))
        page.set_viewport_size({"width": 800, "height": 1000})
        page.goto((STUDY / "document/collection.svg").as_uri())
        page.screenshot(path=str(EVIDENCE / "collection-document.png"))
        page.set_viewport_size({"width": 1040, "height": 900})
        page.goto("http://127.0.0.1:5840/studies/source-import/")
        page.screenshot(path=str(EVIDENCE / "document-html.png"), full_page=True)
        browser_version = browser.version
        context.close()
        browser.close()
    image = Image.open(EVIDENCE / "intake-document.png")
    png_fixtures = [
        ("workshop.drawio.png", "mxfile", original, "text"),
        ("workshop-compressed.drawio.png", "mxGraphModel", compressed, "ztext"),
        ("workshop-international.drawio.png", "mxfile", original, "itext")
    ]
    for filename, keyword, payload, kind in png_fixtures:
        info = PngInfo()
        if kind == "itext":
            info.add_itxt(keyword, payload, zip=True)
        else:
            info.add_text(keyword, quote(payload, safe="~()*!.'"), zip=kind == "ztext")
        path = STUDY / "source" / filename
        image.save(path, pnginfo=info)
        assert run_reader(path, "--page", "all")["pages"] == extracted["pages"]
    image.close()
    # Focused edge cases: wrappers, HTML, attached labels, reverse/loose edges,
    # nested groups and hidden ancestry survive extraction.
    edge_case = EVIDENCE / "semantics.drawio"
    edge_case.write_text("""<mxfile><diagram id="special" name="Special"><mxGraphModel><root>
<mxCell id="0"/><mxCell id="1" parent="0"/>
<mxCell id="outer" value="Outer team" vertex="1" parent="1" style="group;"/>
<mxCell id="inner" value="Inner team" vertex="1" parent="outer" style="group;" visible="0"/>
<UserObject id="a" label="&lt;b&gt;Plan &amp;amp; review&lt;/b&gt;&lt;br&gt;線上" owner="Ada"><mxCell vertex="1" parent="inner" style="html=1;"><mxGeometry x="1" y="2" width="120" height="60" as="geometry"/></mxCell></UserObject>
<mxCell id="b" value="Output" vertex="1" parent="outer"/>
<mxCell id="e" edge="1" parent="1" source="a" target="b" style="startArrow=block;endArrow=none;"/>
<mxCell id="label" value="Returns to plan" vertex="1" parent="e"><mxGeometry relative="1" x="0.2" y="10" as="geometry"/></mxCell>
<mxCell id="loose" edge="1" parent="1" source="b" style="startArrow=none;endArrow=none;"><mxGeometry relative="1" as="geometry"><mxPoint x="400" y="90" as="targetPoint"/></mxGeometry></mxCell>
<mxCell id="dangling" edge="1" parent="1" source="a" target="missing"/>
</root></mxGraphModel></diagram></mxfile>""", encoding="utf-8")
    special = run_reader(edge_case)["pages"][0]
    a = next(n for n in special["nodes"] if n["id"] == "a")
    assert a["label"] == "Plan & review\n線上" and a["properties"]["owner"] == "Ada" and not a["visible"]
    assert a["ancestors"] == ["inner", "outer", "1", "0"]
    assert special["labels"][0]["owner_id"] == "e"
    assert special["edges"][0]["direction"] == "reverse"
    assert special["edges"][1]["target"] is None
    assert special["edges"][1]["geometry"]["targetPoint"] == {"x": 400, "y": 90}
    assert special["warnings"] == ["dangling: missing target missing"]
    invalid_cases = [
        ("bad-compression.drawio", '<mxfile><diagram>not base64!</diagram></mxfile>', "could not be decoded"),
        ("no-content.svg", '<svg xmlns="http://www.w3.org/2000/svg"/>', "no embedded"),
        ("ambiguous.drawio", '<mxfile><diagram name="Same"><mxGraphModel><root/></mxGraphModel></diagram><diagram name="Same"><mxGraphModel><root/></mxGraphModel></diagram></mxfile>', "ambiguous")
    ]
    for filename, content, expected in invalid_cases:
        path = EVIDENCE / filename
        path.write_text(content, encoding="utf-8")
        args = ("--page", "name:Same") if filename.startswith("ambiguous") else ()
        assert expected in run_reader(path, *args, expected=2)
    empty_png = EVIDENCE / "no-content.png"
    Image.new("RGB", (10, 10), "white").save(empty_png)
    assert "No embedded" in run_reader(empty_png, expected=2)
    changes = {
        "source": "source/workshop.drawio",
        "selected_pages": [0, 1], "selection": ["id:intake", "id:collection"],
        "content": {"renamed_labels": [], "omitted_nodes": [], "omitted_edges": [],
                    "merged_nodes": [], "invented_relationships": [], "changed_ownership": []},
        "presentation": [
            "Parent-relative source coordinates were replaced with explicit document and slide positions.",
            "All source node, edge and group labels are unchanged; line wraps vary by destination.",
            "Front desk / Collection desk and Workshop ownership is preserved as labelled regions.",
            "Both pages remain separate in the document and on one 1600×900 slide each.",
            "Repair Room is an original presentation masthead, not an inferred source node.",
            "Cream, navy, blue and warm branch colours replace the source's editor-default styling.",
            "Arrow routing is redrawn; each SVG edge retains the original source and target ids.",
            "Embedded SVG/PNG fixtures show the reflowed intake page and retain both source pages in metadata."
        ],
        "inventories": [semantic_inventory(page) for page in extracted["pages"]]
    }
    write_json(STUDY / "content-changes.json", changes)
    write_json(EVIDENCE / "tests.json", {"started_at": started, "finished_at": now(),
               "cases": TESTS, "case_count": len(TESTS), "all_passed": True,
               "browser": {"engine": "Chromium", "version": browser_version, "page_errors": browser_log},
               "outputs": ["document/intake.svg", "document/collection.svg",
                           "slides/intake.svg", "slides/intake.png", "slides/collection.svg", "slides/collection.png"]})
    print(json.dumps({"all_passed": True, "cases": len(TESTS), "pages": len(extracted["pages"]),
                      "nodes": sum(len(p["nodes"]) for p in extracted["pages"]),
                      "edges": sum(len(p["edges"]) for p in extracted["pages"]),
                      "groups": sum(len(p["groups"]) for p in extracted["pages"]),
                      "browser": browser_version, "evidence": str(EVIDENCE), "finished_at": now()}))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        write_json(EVIDENCE / "failed-run.json", {"failed_at": now(), "cases": TESTS})
        raise
