from pathlib import Path

root = Path('/home/nvidia/ping/productive-ui')
skill = root / 'skills/productive-ui'
p = skill / 'scripts/design-catalog.py'
source = p.read_text()
marker = '\ndef photos(args):\n'
assert source.count(marker) == 1
addition = '''
HALLMARK_RAW = "https://raw.githubusercontent.com/Nutlope/hallmark/main/"
HALLMARK_THEMES = HALLMARK_RAW + "skills/hallmark/"

def fetch_material_source(url):
    request = urllib.request.Request(url, headers={
        "User-Agent": "ProductiveUI/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
        return response.read()

def theme_catalog():
    url = HALLMARK_THEMES + "references/themes/index.json"
    data = json.loads(fetch_material_source(url))
    return data["themes"], {
        "name": "Hallmark material directions", "source_url": url,
        "repository": "https://github.com/Nutlope/hallmark",
        "retrieved_at": datetime.now(timezone.utc).isoformat(),
        "available_records": len(data["themes"]), "license": "MIT",
        "license_notice": (ROOT / "data/HALLMARK-MIT-LICENSE.txt").read_text()
    }

def themes(args):
    """Find maintained material directions by their actual subject and visual properties."""
    catalog, collection = theme_catalog()
    query = " ".join(args.query)
    terms = words(query)
    ranked = []
    for entry in catalog:
        description = " ".join(str(entry.get(key, "")) for key in
                               ("name", "genre", "material", "posture", "photo", "pictured"))
        found = terms & words(description + " " + " ".join(entry.get("keywords", [])))
        if terms and not found:
            continue
        ranked.append((len(found), entry["slug"], {
            **entry, "id": entry["slug"], "matched_terms": sorted(found),
            "unmatched_terms": sorted(terms - found),
            "reference_url": HALLMARK_THEMES + entry["file"],
            "preview_url": HALLMARK_THEMES + entry["picture"]
        }))
    ranked.sort(key=lambda row: (-row[0], row[1]))
    result = {"query": query, "collection": collection,
              "results": [row[2] for row in ranked[:args.limit]],
              "next_action": "Inspect the selected material reference and preview; render two compositions with the project's complete content, then acquire the chosen direction with theme."}
    rendered = json.dumps(result, ensure_ascii=False, indent=2) + "\\n"
    if args.out:
        output = Path(args.out)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(rendered)
    print(rendered, end="")

def theme(args):
    """Acquire one complete direction, preview, exact token CSS and license for project use."""
    catalog, collection = theme_catalog()
    selected = next((entry for entry in catalog if entry["slug"] == args.id), None)
    if selected is None:
        raise ValueError("Theme ID is absent from the current catalogue: " + args.id)
    source_url = HALLMARK_THEMES + selected["file"]
    preview_url = HALLMARK_THEMES + selected["picture"]
    reference = fetch_material_source(source_url).decode("utf-8")
    tokens = re.search(r"## Tokens\\s+\x60\x60\x60css\\s*([\\s\\S]+?)\x60\x60\x60", reference)
    if not tokens:
        raise ValueError("The selected direction has no Tokens CSS block: " + args.id)
    preview = fetch_material_source(preview_url)
    license_url = HALLMARK_RAW + "LICENSE"
    license_text = fetch_material_source(license_url).decode("utf-8")
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    (output / "theme.md").write_text(reference)
    (output / "preview.jpg").write_bytes(preview)
    (output / "tokens.css").write_text(tokens.group(1).strip() + "\\n")
    (output / "LICENSE.txt").write_text(license_text)
    record = {
        "id": selected["slug"], "name": selected["name"],
        "source_url": source_url, "preview_url": preview_url,
        "license_url": license_url, "license": "MIT",
        "retrieved_at": collection["retrieved_at"], "catalogue": collection["source_url"],
        "metadata": selected, "files": ["theme.md", "preview.jpg", "tokens.css", "LICENSE.txt"],
        "use": "Inspect the material and preview. Apply chosen token/type/surface relationships in the project's own composition; keep original source and license beside the adopted materials."
    }
    (output / "SOURCE.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\\n")
    print(json.dumps({"status": "acquired", "out": str(output), **record},
                     ensure_ascii=False, indent=2))

'''
source = source.replace(marker, '\n' + addition + marker, 1)
marker = '    args = parser.parse_args()\n'
assert source.count(marker) == 1
parser = '''    themes_parser = commands.add_parser("themes", help="Search Hallmark's maintained material catalogue by subject and visual properties.")
    themes_parser.add_argument("query", nargs="*")
    themes_parser.add_argument("--limit", type=int, default=3)
    themes_parser.add_argument("--out", help="Save the complete source and selected metadata.")
    theme_parser = commands.add_parser("theme", help="Acquire one complete Hallmark material direction and its preview, tokens and license.")
    theme_parser.add_argument("--id", required=True)
    theme_parser.add_argument("--out", required=True)
'''
source = source.replace(marker, parser + marker, 1)
source = source.replace('{"search":search, "materialize":materialize, "acquire":acquire, "photos":photos}[args.command](args)',
                        '{"search":search, "materialize":materialize, "acquire":acquire, "photos":photos, "themes":themes, "theme":theme}[args.command](args)', 1)
compile(source, str(p), 'exec')
p.write_text(source)

p = skill / 'references/brand-production.md'
text = p.read_text()
marker = '## Materialize a coherent product system\n'
assert text.count(marker) == 1
addition = '''## Explore a wider maintained material collection

For public brand work, search Hallmark's maintained material directions through the same installed tool. The query uses the actual subjects, type character, surfaces and photographic treatment in its current catalogue:

~~~sh
python3 scripts/design-catalog.py themes ceramics gallery --limit 3 --out project/design-sources/themes.json
python3 scripts/design-catalog.py themes research tables --limit 3
python3 scripts/design-catalog.py theme --id atelier --out project/design-sources/atelier
~~~

The search returns each direction's complete metadata, preview URL, reference URL and matched terms. Inspect the actual preview and material description; choose the direction that suits the available content. The acquisition command saves the complete reference, original preview, exact token CSS, source metadata and MIT license together. They remain available locally for continued work. No second Skill installation or external theme-selection executable is needed.

Use a theme's type, palette balance and surface relationships as material. Compose the actual product around its own strongest subject, working object or offer. Render two different arrangements of the same complete content; a palette swap leaves the arrangement unresolved. Carry the chosen material into active controls, full content and the resulting customer output. Keep the acquired source and license alongside adopted tokens and assets. Fetch and license any required font through its original provider, or choose the project's appropriate available face and record that design choice.

## Give brand work a complete finish

Start with the actual material inventory: supplied identity, product screens, photographs, exact offers and the useful action. Choose one memorable relationship that belongs to that material, then build the first useful frame and the active transaction. Read the relevant [art direction](art-direction.md), [typography](typography.md) and [interaction](interaction.md) references for the unresolved decision.

Review three real moments together: arrival, active work and the recipient's result. Check the chosen type and material at desktop and phone widths, with complete copy, actual crops and settled fonts. Inspect the long label, selected state, focus, validation, progress and final output. A beautiful arrival earns a corresponding handoff: a photo product should show the actual photographs with usable selection and original downloads; a written offer should carry complete deciding values and an operable response.

Have a fresh reviewer inspect those same three moments from the ordinary brief. Ask which visual decision they remember and whether they can complete the intended action. Keep the first assessment, make the consequential craft correction and replay the result. Use the existing [review](review.md) and [refinement](refinement.md) routes to finish the work in the same product.

'''
text = text.replace(marker, addition + marker, 1)
p.write_text(text)
print('Updated design-catalog themes/theme routes and brand-production workflow.')
