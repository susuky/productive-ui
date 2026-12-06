from pathlib import Path
import json
repo=Path('/home/nvidia/ping/productive-ui')
def replace_once(text, old, new):
    assert text.count(old)==1, old[:100]
    return text.replace(old,new,1)
p=repo/'skills/productive-ui/scripts/read-diagram-native.mjs'
s=p.read_text()
s=replace_once(s,"import {pathToFileURL} from 'node:url';","import {pathToFileURL} from 'node:url';\nimport {measureEditorial} from './read-editorial-diagram.mjs';")
s=replace_once(s,"const data = await page.evaluate(async req => {","const data = ['html', 'svg'].includes(request.format) ? await measureEditorial(page, request) : await page.evaluate(async req => {")
p.write_text(s)
p=repo/'skills/productive-ui/scripts/read-diagram.py'
s=p.read_text()
s=replace_once(s,"render_dir=None, rendered_svg=None, module_root=None, plantuml_jar=None, screenshot=None):","render_dir=None, rendered_svg=None, module_root=None, plantuml_jar=None, screenshot=None, editorial_map=None):")
s=replace_once(s,'".mermaid": "mermaid", ".puml": "plantuml", ".plantuml": "plantuml"}.get(path.suffix.lower(), "drawio")','".mermaid": "mermaid", ".puml": "plantuml", ".plantuml": "plantuml",\n                  ".html": "html", ".htm": "html"}.get(path.suffix.lower(), "drawio")')
anchor='    else:\n        raise DiagramError("Unknown format " + repr(format))'
block='''    elif format in ("html", "svg"):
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
        raise DiagramError("Unknown format " + repr(format))'''
s=replace_once(s,anchor,block)
s=replace_once(s,'choices=("auto", "drawio", "excalidraw", "mermaid", "plantuml")','choices=("auto", "drawio", "excalidraw", "mermaid", "plantuml", "html", "svg")')
s=replace_once(s,'    parser.add_argument("--output", "-o", type=Path, help="Write JSON here; otherwise print JSON.")','    parser.add_argument("--editorial-map", type=Path, help="Authored HTML/SVG ids, selectors and explicit relationships as JSON.")\n    parser.add_argument("--output", "-o", type=Path, help="Write JSON here; otherwise print JSON.")')
s=replace_once(s,'plantuml_jar=args.plantuml_jar, screenshot=args.screenshot)','plantuml_jar=args.plantuml_jar, screenshot=args.screenshot, editorial_map=args.editorial_map)')
p.write_text(s)
p=repo/'skills/productive-ui/scripts/read-editorial-diagram.mjs'
p.write_text(p.read_text().replace("import fs from 'node:fs/promises';\n",""))
print(json.dumps({"connected":["html","svg"],"reused_review":"review_page","source_changed":False}))
