#!/usr/bin/env python3
"""Search original directions and official stack routes; materialize a small licensed brand kit."""
import argparse
import importlib.util
import io
import json
import zipfile
import re
import urllib.request
import urllib.parse
from html.parser import HTMLParser
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDEX = ROOT / "data" / "design-catalog.json"

def entries():
    return json.loads(INDEX.read_text())["entries"]

def words(value):
    return set(re.findall(r"[^\W_]+", str(value).casefold()))


def stack_names(entry):
    return [entry["id"], entry["title"], *entry.get("aliases", [])]


def stack_constraints(query, explicit, catalog):
    """Bind names as phrases; longer names own overlapping words (React Native / React)."""
    stacks = [entry for entry in catalog if entry["kind"] == "stack"]
    tokenize = lambda value: re.findall(r"[^\W_]+", value.casefold())
    if explicit:
        requested = tokenize(explicit)
        found = [entry["id"] for entry in stacks
                 if any(tokenize(name) == requested for name in stack_names(entry))]
        if len(found) != 1:
            raise ValueError("Choose one supported stack ID or exact alias: " + explicit)
        return {"ids": found, "source": "--stack", "matched_names": [explicit]}
    tokens = tokenize(query)
    matches = []
    for entry in stacks:
        for name in stack_names(entry):
            phrase = tokenize(name)
            for start in range(len(tokens) - len(phrase) + 1):
                if phrase and tokens[start:start + len(phrase)] == phrase:
                    matches.append((start, start + len(phrase), entry["id"], name))
    matches = [match for match in matches if not any(
        other[0] <= match[0] and other[1] >= match[1] and
        other[1] - other[0] > match[1] - match[0] for other in matches)]
    ids = sorted({match[2] for match in matches})
    return {"ids": ids, "source": "query" if ids else None,
            "matched_names": sorted({match[3] for match in matches})}


def search(args):
    query = " ".join(args.query)
    catalog = entries()
    aliases = sorted({term for entry in catalog for term in entry.get("keywords", [])
                      if re.search(r"[\u3400-\u9fff]", term)}, key=lambda term: (-len(term), term))
    searchable = re.sub("(" + "|".join(map(re.escape, aliases)) + ")",
                        r" \1 ", query) if aliases else query
    terms = words(searchable)
    explicit_stack = getattr(args, "stack", None)
    if explicit_stack and args.kind not in (None, "stack"):
        raise ValueError("--stack applies to stack results; use --kind stack or omit --kind.")
    constraint = stack_constraints(query, explicit_stack, catalog) if args.kind in (None, "stack") else {"ids": [], "source": None, "matched_names": []}
    bound_stacks = set(constraint["ids"])
    version_target = next(iter(bound_stacks)) if len(bound_stacks) == 1 else None
    results = []
    for entry in catalog:
        if bound_stacks and (entry["kind"] != "stack" or entry["id"] not in bound_stacks):
            continue
        if args.kind and entry["kind"] != args.kind:
            continue
        if args.density and entry.get("density") != args.density:
            continue
        title = words(entry["id"] + " " + entry["title"])
        keywords = words(" ".join([*entry.get("keywords", []), entry.get("density", ""),
                                   *(entry.get("aliases", []) if bound_stacks else [])]))
        description = words(" ".join(str(entry.get(key, "")) for key in
                            ["composition", "use_when", "material", "display_font",
                             "body_font", "creator", "review_actions", "version_scope"]))
        intended_use = words(entry.get("use_when", ""))
        found = terms & (title | keywords | description)
        if terms and not found and not bound_stacks:
            continue
        # Intended use distinguishes task relevance from an ambiguous style name.
        score = sum(8 * (term in title) + 4 * (term in keywords) +
                    4 * (term in intended_use) + (term in description) for term in found)
        item = {**entry, "matched_terms": sorted(found),
                "unmatched_terms": sorted(terms - found)}
        if args.version and entry["kind"] == "stack" and entry["id"] == version_target:
            item["project_version"] = args.version
            if entry["id"] == "javafx":
                item["sources"] = [url.replace("/25/", "/" + args.version.split(".")[0] + "/") for url in entry["sources"]]
            item["version_action"] = "Read these sources for the project's installed version before using an API."
            if entry["id"] == "react-native":
                item["sources"] = ["https://reactnative.dev/versions"]
                item["version_action"] = ("Open " + args.version +
                    " from the official version index, then its Accessibility guide. "
                    "Use the published links for current and archived releases.")
        results.append((len(found), score, entry["id"], item))
    results.sort(key=lambda row: (-row[0], -row[1], row[2]))
    # Prefer the best coverage of the request; a weaker one-word title match
    # does not become an alternative to a direction matching its real task.
    if terms and results and not bound_stacks:
        results = [row for row in results if row[0] == results[0][0]]
    selected = [row[3] for row in results[:args.limit]]
    matched = set().union(*(set(row["matched_terms"]) for row in selected)) if selected else set()
    result = {"query": query, "unmatched_terms": sorted(terms - matched), "results": selected}
    if bound_stacks:
        result["stack_constraint"] = constraint
    if args.version:
        result["requested_version"] = {"value": args.version, "stack": version_target}
        if version_target is None:
            result["version_action"] = "Name one stack in the query to apply its installed version."
    print(json.dumps(result, ensure_ascii=False, indent=2))


class MetadataText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)


def plain_metadata(value):
    parser = MetadataText()
    parser.feed(value or "")
    return " ".join(" ".join(parser.parts).split())


def hallmark_selection(query, limit):
    """Rank the public curated metadata, then resolve selected files at Commons."""
    metadata_url = "https://raw.githubusercontent.com/Nutlope/hallmark/main/skills/hallmark/scripts/photos.json"
    request = urllib.request.Request(metadata_url, headers={
        "User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
        data = json.load(response)
    terms = words(query)
    ranked = []
    for photo in data["photos"]:
        subject = " ".join([photo["subject"], photo["id"], *photo.get("tags", []),
                            *(str(photo.get(key, "")) for key in ("cat", "tone", "temp", "people"))])
        found = terms & words(subject)
        if found:
            ranked.append((len(found), photo.get("q", 0), photo["id"], photo, sorted(found)))
    ranked.sort(key=lambda row: (-row[0], -row[1], row[2]))
    if ranked:
        ranked = [row for row in ranked if row[0] == ranked[0][0]]
    selected = [{"metadata": row[3], "matched_terms": row[4]} for row in ranked[:limit]]
    collection = {
        "id": "hallmark", "name": "Hallmark curated Commons photographs",
        "repository": "https://github.com/Nutlope/hallmark", "metadata_url": metadata_url,
        "built": data.get("built"), "available_records": len(data["photos"]),
        "metadata_license": "MIT",
        "metadata_license_url": "https://github.com/Nutlope/hallmark/blob/main/LICENSE",
        "metadata_license_notice": (ROOT / "data" / "HALLMARK-MIT-LICENSE.txt").read_text(),
        "selection": "Keep the strongest actual query-term coverage, then rank the curator's original q label and filename. Image rights come from each current Commons record."
    }
    return collection, selected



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
    rendered = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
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
    tokens = re.search(r"## Tokens\s+```css\s*([\s\S]+?)```", reference)
    if not tokens:
        raise ValueError("The selected direction has no Tokens CSS block: " + args.id)
    preview = fetch_material_source(preview_url)
    license_url = HALLMARK_RAW + "LICENSE"
    license_text = fetch_material_source(license_url).decode("utf-8")
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    (output / "theme.md").write_text(reference)
    (output / "preview.jpg").write_bytes(preview)
    (output / "tokens.css").write_text(tokens.group(1).strip() + "\n")
    (output / "LICENSE.txt").write_text(license_text)
    record = {
        "id": selected["slug"], "name": selected["name"],
        "source_url": source_url, "preview_url": preview_url,
        "license_url": license_url, "license": "MIT",
        "retrieved_at": collection["retrieved_at"], "catalogue": collection["source_url"],
        "metadata": selected, "files": ["theme.md", "preview.jpg", "tokens.css", "LICENSE.txt"],
        "use": "Inspect the material and preview. Apply chosen token/type/surface relationships in the project's own composition; keep original source and license beside the adopted materials."
    }
    if args.structure:
        record["structure"] = acquire_structure(args.structure, output / "structure")
        record["files"].append("structure/")
    (output / "SOURCE.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"status": "acquired", "out": str(output), **record},
                     ensure_ascii=False, indent=2))



def structure_catalog():
    url = HALLMARK_THEMES + "references/macrostructures.md"
    document = fetch_material_source(url).decode("utf-8")
    rows = []
    for line in document.splitlines():
        match = re.search(r"\]\(macrostructures/([a-z0-9-]+)\.md\)", line)
        if match:
            description = re.sub(r"\[[^\]]+\]\([^)]+\)", "", line).lstrip("- ").replace("**", "").strip()
            rows.append({"id": match.group(1), "description": description,
                         "reference_url": HALLMARK_THEMES + "references/macrostructures/" + match.group(1) + ".md"})
    return rows, document, url


def structures(args):
    rows, _, source_url = structure_catalog()
    terms = words(" ".join(args.query))
    selected = [row for row in rows if not terms or terms & words(row["id"] + " " + row["description"])]
    print(json.dumps({"source_url": source_url, "results": selected}, ensure_ascii=False, indent=2))


def acquire_structure(structure_id, output):
    rows, index, source_url = structure_catalog()
    selected = next((row for row in rows if row["id"] == structure_id), None)
    if selected is None:
        raise ValueError("Choose a current structure ID from the structures command.")
    names = [
        "references/anatomy.md", "references/layout.md",
        "references/macrostructures/" + structure_id + ".md",
        "references/interaction-and-states.md", "references/responsive.md",
        "references/review-hero.md", "references/review-finish.md"
    ]
    output.mkdir(parents=True, exist_ok=True)
    (output / "references").mkdir(exist_ok=True)
    (output / "references/macrostructures.md").write_text(index, encoding="utf-8")
    files = ["references/macrostructures.md"]
    for name in names:
        destination = output / name
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(fetch_material_source(HALLMARK_THEMES + name))
        files.append(name)
    (output / "LICENSE").write_bytes(fetch_material_source(HALLMARK_RAW + "LICENSE"))
    files.append("LICENSE")
    record = {**selected, "source_url": source_url,
              "retrieved_at": datetime.now(timezone.utc).isoformat(), "files": files,
              "read_next": ["references/anatomy.md", "references/macrostructures/" + structure_id + ".md",
                            "references/layout.md"],
              "next_action": "Build this structure around the actual task and content, then operate its primary action."}
    (output / "SOURCE.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return record


def structure(args):
    record = acquire_structure(args.id, Path(args.out))
    print(json.dumps({"status": "acquired", "out": args.out, **record}, ensure_ascii=False, indent=2))


PRODUCTION_PACKAGES = {
    "taste": {"repository": "Leonxlnx/taste-skill", "path": "skills/taste-skill",
              "read_next": ["SKILL.md", "references/sections.md", "references/layout-v4.md", "references/photos.md"],
              "entry": "scripts/start.mjs"},
    "impeccable": {"repository": "pbakaus/impeccable", "path": "plugin/skills/impeccable",
                   "read_next": ["reference/live.md", "reference/live-setup.md"],
                   "entry": "scripts/impeccable"},
}


def production_kit(args):
    package = PRODUCTION_PACKAGES[args.source]
    source_url = "https://codeload.github.com/" + package["repository"] + "/zip/refs/heads/main"
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    files = []
    with zipfile.ZipFile(io.BytesIO(fetch_material_source(source_url))) as archive:
        archive_root = archive.infolist()[0].filename.split("/", 1)[0] + "/"
        prefix = archive_root + package["path"] + "/"
        for item in archive.infolist():
            if item.is_dir() or not item.filename.startswith(prefix):
                continue
            name = item.filename[len(prefix):]
            destination = output / name
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(archive.read(item))
            executable_bits = (item.external_attr >> 16) & 0o111
            if executable_bits:
                destination.chmod(destination.stat().st_mode | executable_bits)
            files.append(name)
        (output / "LICENSE").write_bytes(archive.read(archive_root + "LICENSE"))
        if "LICENSE" not in files:
            files.append("LICENSE")
    record = {"source": args.source, "repository": "https://github.com/" + package["repository"],
              "archive_url": source_url, "package_path": package["path"],
              "retrieved_at": datetime.now(timezone.utc).isoformat(), "files": files,
              "read_next": package["read_next"], "entry": package["entry"],
              "runtime_status": "not_started",
              "use": "Project tool dependency. Read the selected production contract; run its real entry point in the project."}
    (output / "SOURCE.json").write_text(json.dumps(record, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": "acquired", "source": args.source, "out": str(output),
                      "file_count": len(files), "entry": str(output / package["entry"]),
                      "read_next": [str(output / name) for name in package["read_next"]],
                      "runtime_status": "not_started"}, ensure_ascii=False, indent=2))


def photos(args):
    """Find specific photographic subjects with the provider's original attribution."""
    query = " ".join(args.query)
    if not 1 <= args.limit <= 50:
        raise ValueError("Commons supports 1 to 50 results per request.")
    collection, selected = hallmark_selection(query, args.limit) if args.collection == "hallmark" else (None, [])
    params = {
        "action": "query", "format": "json", "formatversion": 2,
        "generator": "search", "gsrsearch": query + " filetype:bitmap",
        "gsrnamespace": 6, "gsrlimit": args.limit, "prop": "imageinfo",
        "iiprop": "url|size|mime|thumbmime|extmetadata", "iiurlwidth": args.width,
        "iiextmetadatafilter": "Artist|Credit|Attribution|LicenseShortName|LicenseUrl|UsageTerms|AttributionRequired|Restrictions|ImageDescription"
    }
    if collection:
        for key in ("generator", "gsrsearch", "gsrnamespace", "gsrlimit"):
            params.pop(key)
        params.update({"titles": "|".join("File:" + row["metadata"]["id"] for row in selected), "redirects": 1})
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    if collection and not selected:
        data = {"query": {"pages": []}}
        url = collection["metadata_url"]
    else:
        request = urllib.request.Request(url, headers={
            "User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"
        })
        with urllib.request.urlopen(request, timeout=45) as response:
            data = json.load(response)
    if "error" in data:
        raise ValueError(data["error"].get("info", str(data["error"])))
    curated = {"File:" + row["metadata"]["id"]: {**row, "rank": index}
               for index, row in enumerate(selected)}
    for group in ("normalized", "redirects"):
        for mapping in data.get("query", {}).get(group, []):
            if mapping["from"] in curated:
                curated[mapping["to"]] = curated.pop(mapping["from"])
    results = []
    resolved_titles = set()
    for page in sorted(data.get("query", {}).get("pages", []),
                       key=lambda item: curated.get(item["title"], {}).get("rank", item.get("index", 0))):
        if not page.get("imageinfo"):
            continue
        info = page["imageinfo"][0]
        metadata = info.get("extmetadata", {})
        def value(key):
            return plain_metadata(metadata.get(key, {}).get("value", ""))
        license_url = value("LicenseUrl")
        license_location = "provider_terms" if license_url else None
        if not license_url and value("LicenseShortName") == "Public domain":
            license_url = info["descriptionurl"]
            license_location = "source_declaration"
        record = {
            "id": "commons-" + str(page["pageid"]),
            "title": page["title"].removeprefix("File:"),
            "description": value("ImageDescription"),
            "creator": value("Artist"),
            "source": info["descriptionurl"],
            "license": value("LicenseShortName"),
            "license_url": license_url,
            "license_location": license_location,
            "asset_url": info.get("thumburl", info["url"]),
            "original_url": info["url"],
            "source_width": info["width"], "source_height": info["height"],
            "requested_preview_width": args.width,
            "source_mime": info.get("mime"),
            "credit": value("Credit"), "attribution": value("Attribution"),
            "usage_terms": value("UsageTerms"),
            "attribution_required": value("AttributionRequired"),
            "restrictions": value("Restrictions"),
            "provider": "Wikimedia Commons", "provider_page_id": page["pageid"],
            "provider_metadata": metadata
        }
        if collection:
            choice = curated[page["title"]]
            record["curation"] = {"collection": collection, "metadata": choice["metadata"]}
            record["matched_terms"] = choice["matched_terms"]
            record["unmatched_terms"] = sorted(words(query) - set(choice["matched_terms"]))
            resolved_titles.add(page["title"])
        record["missing_provenance"] = [key for key in ("creator", "license", "license_url") if not record[key]]
        results.append(record)
    result = {
        "query": query, "provider": "Wikimedia Commons", "request_url": url,
        "retrieved_at": datetime.now(timezone.utc).isoformat(), "results": results,
        "next_action": "Inspect the original source, license and image. Choose a subject and crop that fit the product; acquire the selected ID into its local brand directory."
    }
    if collection:
        result["collection"] = collection
        matched = set().union(*(set(item["matched_terms"]) for item in results)) if results else set()
        result["unmatched_terms"] = sorted(words(query) - matched)
        result["unresolved_collection_titles"] = [title for title in curated if title not in resolved_titles]
    rendered = json.dumps(result, ensure_ascii=False, indent=2) + "\n"
    if args.out:
        output = Path(args.out)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(rendered)
    print(rendered, end="")


def rgb(value):
    return {"colorSpace": "srgb", "components": [int(value[i:i+2], 16) / 255 for i in (1, 3, 5)], "alpha": 1}

def kit_tokens(style):
    result = {"color": {name: {"$type": "color", "$value": rgb(value)} for name, value in style["colors"].items()}}
    result["type"] = {
        "display": {"$type": "fontFamily", "$value": [v.strip() for v in style["display_font"].split(",")]},
        "body": {"$type": "fontFamily", "$value": [v.strip() for v in style["body_font"].split(",")]}}
    result["space"] = {name: {"$type": "dimension", "$value": {"value": value, "unit": "rem"}} for name, value in {"small":.5, "medium":1, "large":2, "section":4}.items()}
    result["control"] = {"radius":{"$type":"dimension","$value":{"value":4,"unit":"px"}}}
    return result

def material(style):
    ink = style["colors"]["text"]
    kind = style["material"]
    shapes = {
        "paper": '<filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/></filter><rect width="160" height="160" filter="url(#paper)" opacity=".09"/>',
        "grain": '<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".24 .66" numOctaves="2" stitchTiles="stitch"/></filter><rect width="160" height="160" filter="url(#grain)" opacity=".1"/>',
        "grid": f'<path d="M0 0H160V160M0 40H160M0 80H160M0 120H160M40 0V160M80 0V160M120 0V160" fill="none" stroke="{ink}" stroke-opacity=".07"/>',
        "stars": f'<g fill="{ink}" opacity=".16"><circle cx="17" cy="26" r="1"/><circle cx="113" cy="51" r="1.3"/><circle cx="57" cy="132" r=".8"/><circle cx="142" cy="117" r="1"/></g>',
        "rules": f'<path d="M0 39.5H160M0 79.5H160M0 119.5H160M0 159.5H160" stroke="{ink}" stroke-opacity=".06"/>',
        "waves": f'<path d="M-40 40Q0 0 40 40T120 40T200 40M-40 100Q0 60 40 100T120 100T200 100M-40 160Q0 120 40 160T120 160T200 160" fill="none" stroke="{ink}" stroke-opacity=".07"/>',
        "hatch": f'<path d="M0 160L160 0M-40 160L120 0M40 160L200 0M-80 160L80 0M80 160L240 0" stroke="{ink}" stroke-opacity=".06"/>',
        "leaves": f'<g fill="none" stroke="{ink}" stroke-opacity=".08"><path d="M30 130Q20 30 110 20Q120 110 30 130ZM30 130L110 20M50 100L92 91M68 75L67 40"/></g>',
        "orbit": f'<g fill="none" stroke="{ink}" stroke-opacity=".07"><ellipse cx="80" cy="80" rx="70" ry="24" transform="rotate(-35 80 80)"/><circle cx="80" cy="80" r="52"/></g>'
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">' + shapes[kind] + '</svg>'

def download_asset(asset, output):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", asset["id"]):
        raise ValueError("Use a lowercase asset ID with optional hyphens.")
    request = urllib.request.Request(asset["asset_url"], headers={
        "User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
        content = response.read()
        content_type = response.headers.get_content_type()
        resolved_url = response.geturl()
    extension = {"image/jpeg":".jpg", "image/png":".png", "image/webp":".webp", "image/svg+xml":".svg"}.get(content_type)
    if not extension:
        raise ValueError("Asset provider returned an unsupported image format: " + content_type)
    filename = asset["id"] + extension
    (output / filename).write_bytes(content)
    return {**asset, "local_file":filename, "downloaded_at":datetime.now(timezone.utc).isoformat(),
            "resolved_url":resolved_url, "content_type":content_type, "bytes":len(content)}

def acquire(args):
    asset = json.loads(Path(args.record).read_text())
    if args.id:
        asset = next((item for item in asset.get("results", []) if item["id"] == args.id), None)
        if asset is None:
            raise ValueError("The selected asset ID is absent from this search result.")
    for key in ["id", "title", "creator", "source", "license", "license_url", "asset_url"]:
        if not asset.get(key):
            raise ValueError("Asset record needs " + key)
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    downloaded = download_asset(asset, output)
    attribution_path = output / "ATTRIBUTION.json"
    attribution = json.loads(attribution_path.read_text()) if attribution_path.exists() else {"assets":[]}
    attribution["assets"] = [a for a in attribution.get("assets",[]) if a["id"] != asset["id"]] + [downloaded]
    attribution_path.write_text(json.dumps(attribution, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps({"status":"acquired","out":str(output),"asset":downloaded}, ensure_ascii=False, indent=2))

def materialize(args):
    by_id = {entry["id"]: entry for entry in entries()}
    style = by_id[args.style]
    if style["kind"] != "style":
        raise ValueError("Choose a style ID.")
    output = Path(args.out)
    output.mkdir(parents=True, exist_ok=True)
    spec = importlib.util.spec_from_file_location("pui_tokens", ROOT / "scripts" / "export-design-system.py")
    exporter = importlib.util.module_from_spec(spec); spec.loader.exec_module(exporter)
    spec = importlib.util.spec_from_file_location("pui_materials", ROOT / "scripts" / "material-system.py")
    materials = importlib.util.module_from_spec(spec); spec.loader.exec_module(materials)
    intent = json.loads(Path(args.intent).read_text(encoding="utf-8")) if args.intent else {}
    system = materials.build_system(style, intent, preview_model=args.preview)
    tokens, css = exporter.export(exporter.merge(kit_tokens(style), system["tokens"]))
    (output / "design-system.tokens.json").write_text(json.dumps(tokens, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "design-system.css").write_text(css, encoding="utf-8")
    material_style = {**style, "colors": {**style["colors"], **intent.get("colors", {})}}
    (output / "material.svg").write_text(material(material_style), encoding="utf-8")
    (output / "brand.css").write_text(
        '@import url("./design-system.css");\n@import url("./production.css");\n'
        '.pui-material{background-color:var(--color-background);background-image:url("./material.svg")}\n',
        encoding="utf-8")
    materials.write_resources(ROOT, output, system)
    attribution_path = output / "ATTRIBUTION.json"
    attribution = json.loads(attribution_path.read_text()) if attribution_path.exists() else {"assets":[]}
    attribution.update({"style": args.style, "material": {"creator":"Productive UI", "license":"MIT", "source":"Original procedural SVG in this package"}})
    if args.asset:
        asset = by_id[args.asset]
        if asset["kind"] != "asset":
            raise ValueError("Choose an asset ID.")
        downloaded = download_asset(asset, output)
        attribution["assets"] = [item for item in attribution.get("assets", []) if item["id"] != asset["id"]] + [downloaded]
    (output / "ATTRIBUTION.json").write_text(json.dumps(attribution, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "DESIGN.md").write_text(
        "# " + system["intent"]["name"] + "\n\nDirection: " + style["title"] + ". Material: " + style["material"] + ".\n"
        + materials.design_note(system)
        + "\n## Assets\n\nSee ATTRIBUTION.json for each actual asset's creator, origin and license.\n",
        encoding="utf-8")
    print(json.dumps({
        "status": "materialized", "style": args.style,
        "files": sorted(p.name for p in output.iterdir() if p.is_file()),
        "out": str(output),
        "preview": str(output / "material-preview.html") if system["intent"]["preview_model"] else None,
        "system": {key: system["intent"][key] for key in ("layout", "density", "language", "preview_model")},
        "next_action": "Operate the named first action in the actual product structure using these materials.",
        "assets": attribution["assets"]
    }, ensure_ascii=False, indent=2))

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    query = commands.add_parser("search")
    query.add_argument("query", nargs="*")
    query.add_argument("--kind", choices=["style","stack","asset"])
    query.add_argument("--density", choices=["compact","comfortable","airy"])
    query.add_argument("--stack", help="Bind results to one supported stack ID or exact platform alias.")
    query.add_argument("--version", help="Installed version of the stack explicitly named in the query or --stack.")
    query.add_argument("--limit", type=int, default=3)
    build = commands.add_parser("materialize")
    build.add_argument("--style", required=True)
    build.add_argument("--asset")
    build.add_argument("--intent", help="Actual product object, first action, density, language and state meanings as JSON.")
    build.add_argument("--preview", choices=["collection-detail"],
                       help="Opt in only when title/meta/value/state fully represent the actual collection/detail object.")
    build.add_argument("--out", required=True)
    acquire_parser = commands.add_parser("acquire")
    acquire_parser.add_argument("--record", required=True)
    acquire_parser.add_argument("--out", required=True)
    acquire_parser.add_argument("--id", help="Selected ID from a saved photos result; omit for one authored asset record.")
    photo_parser = commands.add_parser("photos", help="Search Commons for the actual photographic subject and its attribution.")
    photo_parser.add_argument("query", nargs="+")
    photo_parser.add_argument("--collection", choices=["commons", "hallmark"], default="commons",
                              help="Search Commons directly or Hallmark curated metadata with current Commons provenance.")
    photo_parser.add_argument("--limit", type=int, default=6)
    photo_parser.add_argument("--width", type=int, default=1600, help="Requested provider thumbnail width.")
    photo_parser.add_argument("--out", help="Save results for acquire --record ... --id ...")
    themes_parser = commands.add_parser("themes", help="Search Hallmark's maintained material catalogue by subject and visual properties.")
    themes_parser.add_argument("query", nargs="*")
    themes_parser.add_argument("--limit", type=int, default=3)
    themes_parser.add_argument("--out", help="Save the complete source and selected metadata.")
    theme_parser = commands.add_parser("theme", help="Acquire one complete Hallmark material direction and its preview, tokens and license.")
    theme_parser.add_argument("--id", required=True)
    theme_parser.add_argument("--out", required=True)
    theme_parser.add_argument("--structure", help="Acquire the selected Hallmark structure and task/layout production references beside the material.")
    structures_parser = commands.add_parser("structures", help="List current Hallmark page structures by actual task or content.")
    structures_parser.add_argument("query", nargs="*")
    structure_parser = commands.add_parser("structure", help="Acquire one selected Hallmark structure and its production references.")
    structure_parser.add_argument("--id", required=True)
    structure_parser.add_argument("--out", required=True)
    kit_parser = commands.add_parser("production-kit", help="Acquire an intact maintained production tool/asset package into the project cache.")
    kit_parser.add_argument("--source", choices=sorted(PRODUCTION_PACKAGES), required=True)
    kit_parser.add_argument("--out", required=True)
    args = parser.parse_args()
    {"search":search, "materialize":materialize, "acquire":acquire, "photos":photos,
     "themes":themes, "theme":theme, "structures":structures, "structure":structure,
     "production-kit":production_kit}[args.command](args)

if __name__ == "__main__":
    main()
