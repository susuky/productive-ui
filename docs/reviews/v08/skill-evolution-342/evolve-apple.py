from pathlib import Path
import json

root = Path('/home/nvidia/ping/productive-ui')
skill = root / 'skills/productive-ui'
p = skill / 'scripts/apple-guidance.py'
source = p.read_text()
def replace(old, new):
    global source
    assert source.count(old) == 1, old[:90]
    source = source.replace(old, new, 1)

replace('    parser.add_argument("--timeout", type=float, default=20)',
'''    parser.add_argument("--cache-dir", type=Path,
                        help="Save complete official reads in this project directory for later local review.")
    parser.add_argument("--offline", action="store_true",
                        help="Read the selected saved articles without making network requests; requires --cache-dir.")
    parser.add_argument("--timeout", type=float, default=20)''')
replace('    data = json.loads(INDEX.read_text(encoding="utf-8"))',
'''    if args.offline and not args.cache_dir:
        parser.error("--offline requires --cache-dir")
    data = json.loads(INDEX.read_text(encoding="utf-8"))''')
replace('''    if args.read or args.article:
        for entry in results:
            try:
                entry["source_read"] = read_source(entry, args.timeout, args.article)
            except (OSError, ValueError, urllib.error.URLError) as error:
                entry["source_read"] = {"error": str(error), "url": entry["reading_url"]}
                failed = True''',
'''    if args.read or args.article or args.offline:
        for entry in results:
            try:
                cache_file = args.cache_dir / (entry["id"] + ".json") if args.cache_dir else None
                if args.offline:
                    saved = json.loads(cache_file.read_text(encoding="utf-8"))
                    read = {**saved["source_read"], "access": "saved",
                            "cache_path": str(cache_file)}
                else:
                    read = read_source(entry, args.timeout, args.article or bool(cache_file))
                    read["access"] = "live"
                    if cache_file:
                        cache_file.parent.mkdir(parents=True, exist_ok=True)
                        cache_file.write_text(json.dumps({
                            "id": entry["id"], "source_url": entry["source_url"],
                            "reading_url": entry["reading_url"], "source_read": read
                        }, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
                        read["cache_path"] = str(cache_file)
                if not args.article:
                    read.pop("article", None)
                entry["source_read"] = read
            except (OSError, ValueError, KeyError, urllib.error.URLError) as error:
                entry["source_read"] = {"error": str(error), "url": entry["reading_url"],
                                        "access": "saved" if args.offline else "live"}
                failed = True''')
replace('''                    print(f'Live source: HTTP {read["http_status"]}; {read["bytes_read"]} bytes; {read["read_at"]}')''',
'''                    label = "Saved source, originally read" if read["access"] == "saved" else "Live source"
                    print(f'{label}: HTTP {read["http_status"]}; {read["bytes_read"]} bytes; {read["read_at"]}')''')
p.write_text(source)

p = skill / 'references/apple-guidance.md'
text = p.read_text()
marker = '## Index ownership and maintenance\n'
assert text.count(marker) == 1
addition = '''## Keep the current review sources available locally

Use a project-local source directory when the review spans several sessions or continues without network access. The existing lookup can save the complete official article, original URL, API metadata and actual read time:

~~~sh
python3 scripts/apple-guidance.py --id accessibility --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id layout --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id typography --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id color --article --cache-dir project/.tools/apple-sources
python3 scripts/apple-guidance.py --id designing-for-ios --article --cache-dir project/.tools/apple-sources
~~~

Select the actual platform introduction and the topics exposed by the screen. A Mac document editor also needs windows, menus, keyboard and document guidance; a phone intake form needs text input, navigation and the relevant controls. Save those selected articles through the same command. The project's local files contain the full original wording for detailed review and source headings for citations.

~~~sh
python3 scripts/apple-guidance.py --id typography --platform iPhone --framework Flutter \
  --offline --article --cache-dir project/.tools/apple-sources
~~~

Offline mode makes no network request. Its output identifies a saved source and the original read time. A later live `--read` or `--article` with the same directory refreshes that selected article. Keep these source files with the project's working reference material. Report the actual source time when it affects an API or platform decision.

## Review through four useful perspectives

Read the relevant source, inspect the current implementation, then operate the exposed task. Work through these perspectives in the same review; use independent reviewers when the requested scope benefits from them.

| Perspective | Question to settle | Concrete observation |
|---|---|---|
| Person and task | Does navigation follow the person's objects and return paths? | Open a real object, change it, follow the adjacent task and return with the same selection and unfinished work. |
| Platform behavior | Do commands, windows, menus and input behave as the target platform expects? | Use the system back/close action, keyboard commands, active window, context menu and native file picker that the task exposes. |
| Inclusive operation | Does the complete task survive the person's actual text, input and display settings? | Use the supported largest text setting, VoiceOver or the platform's reader, software keyboard, reduced motion and contrast/transparency settings on the relevant runtime. |
| Visual character | Is there a deliberate, coherent relationship between the content and its controls? | Inspect the first useful frame, active control and completed output; choose one specific improvement in type, spacing, material or hierarchy and render it. |

Keep findings tied to the exact observed control or state. Separate an Apple rule with its source heading from a design choice with its task-based reason. Give the current behavior, consequence, concrete source edit and replay; finish the authorized corrections in the product.

## Translate the principle into the project's framework

Use the actual installed framework version and deployment targets. The CLI's `implementation_route` supplies the primary framework documentation; read the specific API before editing.

| Needed behavior | Native implementation boundary | Cross-platform implementation boundary |
|---|---|---|
| Selection and adaptive navigation | SwiftUI navigation/split-view state; UIKit or AppKit selection and controller/window state | Flutter Navigator/Router or React Native navigation state; webview route/selection state in Tauri/Electron. Preserve the selected object while changing the visible panes. |
| System text and keyboard | Dynamic Type/text styles, supported layout guides and native focus | Respect the framework's system text scaling and keyboard/inset API. Keep an operable scroll owner around the entire editing task. |
| Desktop commands and documents | AppKit/SwiftUI menu, key-window and document lifecycle | Tauri/Electron native menu, window and file-dialog APIs around web content. Target the actual focused document and retain each window's draft. |
| Native system surfaces | WidgetKit/ActivityKit or other supported native targets | A platform extension target owns the system surface; send the product's real data across the existing framework bridge. |
| Materials and state | Supported semantic system material and appearance | Use the supported platform/native material where available, with legible content and actual reduced-transparency/high-contrast behavior; keep webview content and control layers distinct. |

Translate the responsibility and the runtime behavior before choosing a similarly named widget. Reopen the corrected task on the target runtime and record its actual result beside the source.

'''
text = text.replace(marker, addition + marker, 1)
text = text.replace('Current source reads happen on demand; the skill does not bundle a third-party corpus or Apple article archive.',
                    'Current source reads happen on demand. The optional project-local source directory supports complete offline article reading; the installed Skill carries the focused index and framework routes.')
p.write_text(text)
print(json.dumps({"changed": ["scripts/apple-guidance.py", "references/apple-guidance.md"],
                  "cache": "complete selected official articles; explicit offline mode; original read time"}))
