#!/usr/bin/env python3
"""Prepare the maintained publication-diagram references and tools in one project directory."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import urllib.request

RAW = "https://raw.githubusercontent.com/cathrynlavery/diagram-design/main/"
PACKAGE = RAW + "skills/diagram-design/"
TOOLS = ["mcp_server.py", "self_check.py", "verify_geometry.py", "export_svg.py",
         "export_png.py", "export_pdf.py", "drawio_extract.py", "mermaid_extract.py",
         "excalidraw_extract.py", "plantuml_extract.py"]
SHARED = ["primitives-core.md", "style-guide.md", "output-spec.md", "profiles.md",
          "semantic-patterns.md", "import-drawio.md", "import-mermaid.md",
          "import-excalidraw.md", "import-plantuml.md"]

def fetch(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": "ProductiveUI/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
        return response.read()

def catalogue():
    text = fetch(PACKAGE + "SKILL.md").decode("utf-8")
    rows = {}
    for line in text.splitlines():
        link = re.search(r"\((references/type-([a-z0-9-]+)\.md)\)", line)
        if not link:
            continue
        cells = [cell.strip().replace("**", "") for cell in line.strip("|").split("|")]
        rows[link.group(2)] = {"id": link.group(2), "reference": link.group(1),
                              "title": cells[1] if len(cells)>2 else link.group(2),
                              "shows": cells[0] if len(cells)>2 else "",
                              "source_url": PACKAGE + link.group(1)}
    return list(rows.values())

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    query = commands.add_parser("catalog", help="List the current publication types and source references.")
    query.add_argument("query", nargs="*")
    prepare = commands.add_parser("prepare", help="Save selected type references, shared production guidance and maintained tools locally.")
    prepare.add_argument("--type", action="append", required=True, dest="types")
    prepare.add_argument("--out", required=True, type=Path)
    prepare.add_argument("--motion", action="store_true",
                         help="Include the canonical motion template and its production contract.")
    args = parser.parse_args()
    rows = catalogue()
    if args.command == "catalog":
        terms = set(" ".join(args.query).casefold().split())
        selected = [row for row in rows if not terms or
                    any(term in (row["title"]+" "+row["shows"]+" "+row["id"]).casefold() for term in terms)]
        print(json.dumps({"source": PACKAGE+"SKILL.md", "available_types": len(rows),
                          "retrieved_at": datetime.now(timezone.utc).isoformat(),
                          "results": selected}, ensure_ascii=False, indent=2))
        return 0
    by_id = {row["id"]:row for row in rows}
    unknown = [value for value in args.types if value not in by_id]
    if unknown:
        parser.error("Unknown type: "+", ".join(unknown)+". Use catalog to select the current ID.")
    selected = [by_id[value] for value in dict.fromkeys(args.types)]
    files = {"LICENSE":RAW+"LICENSE", "THIRD_PARTY_LICENSES.md":RAW+"THIRD_PARTY_LICENSES.md"}
    files.update({"scripts/"+name:PACKAGE+"scripts/"+name for name in TOOLS})
    files.update({"references/"+name:PACKAGE+"references/"+name for name in SHARED})
    files.update({row["reference"]:row["source_url"] for row in selected})
    if "schedule-network" in args.types:
        type_root = "type-tools/schedule-network/"
        type_scripts = ["verify-schedule-network.py", "verify_static_svg_visibility.py",
                        "html_comments.py", "test-verify-schedule-network.py"]
        files.update({type_root+"scripts/"+name:RAW+"scripts/"+name for name in type_scripts})
        for suffix in ("", "-dark", "-full"):
            name = "example-schedule-network"+suffix+".html"
            files[type_root+"skills/diagram-design/assets/"+name] = PACKAGE+"assets/"+name
    if args.motion:
        files["assets/template-motion.html"] = PACKAGE + "assets/template-motion.html"
        files["references/animation.md"] = PACKAGE + "references/animation.md"
    args.out.mkdir(parents=True, exist_ok=True)
    def save(item):
        name, url = item
        data = fetch(url)
        destination = args.out / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
        return {"path":name, "source_url":url, "bytes":len(data)}
    with ThreadPoolExecutor(max_workers=4) as pool:
        downloaded = list(pool.map(save, files.items()))
    record = {"source":"https://github.com/cathrynlavery/diagram-design",
              "retrieved_at":datetime.now(timezone.utc).isoformat(),
              "available_types":len(rows), "selected_types":selected, "files":downloaded,
              "motion":args.motion,
              "specialist_checks": (["type-tools/schedule-network/scripts/verify-schedule-network.py",
                                     "type-tools/schedule-network/scripts/test-verify-schedule-network.py"]
                                    if "schedule-network" in args.types else []),
              "mcp_command":["python3",str((args.out/"scripts/mcp_server.py").resolve())],
              "read_next":["references/profiles.md",*[row["reference"] for row in selected],
                           "references/primitives-core.md","references/output-spec.md",
                           *(["references/animation.md","assets/template-motion.html"] if args.motion else [])],
              "next_action":"Keep the project's brand profile and editable model beside its output. Read the selected references; use the local check/render/export tools on the actual diagram."}
    (args.out/"catalog.json").write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n")
    (args.out/"SOURCES.json").write_text(json.dumps(record,ensure_ascii=False,indent=2)+"\n")
    print(json.dumps(record,ensure_ascii=False,indent=2))
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
