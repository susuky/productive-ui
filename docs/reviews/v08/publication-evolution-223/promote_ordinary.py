#!/usr/bin/env python3
"""Preview the bounded ordinary214 publication; --apply uses the reviewed path list."""
from __future__ import annotations

import argparse
import difflib
import html
import io
import json
import posixpath
import re
import sys
import zipfile
from pathlib import Path

DEFAULT_CONFIG = Path(__file__).with_name("publication-inputs.json")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def read_text(path):
    return path.read_bytes().decode("utf-8") if path.is_file() else ""


def replace_once(text, before, after, label):
    if text.count(before) != 1:
        raise ValueError(f"{label}: expected one explicit edit anchor")
    return text.replace(before, after, 1)


def cache_name(text, name):
    text, count = re.subn(
        r"\bconst CACHE\s*=\s*(['\"])[^'\"]+\1",
        lambda _: "const CACHE='" + name + "'", text,
    )
    if count != 1:
        raise ValueError("Expected one service-worker CACHE declaration")
    return text


def tokens(text, path):
    # Keep HTML tags independent: current SEO inserts and the new CSS URL coexist.
    return re.split(r"(<[^>]*>)", text) if path.endswith(".html") else text.splitlines(True)


def edits(base, changed):
    return [(a, b, changed[c:d]) for tag, a, b, c, d in
            difflib.SequenceMatcher(None, base, changed, autojunk=False).get_opcodes()
            if tag != "equal"]


def overlap(left, right):
    a, b, _ = left
    c, d, _ = right
    if a == b and c == d:
        return a == c
    if a == b:
        return c < a < d
    if c == d:
        return a < c < b
    return max(a, c) < min(b, d)


def merge_text(base, candidate, current, path):
    if current == base or current == candidate:
        return candidate
    if candidate == base:
        return current
    original = tokens(base, path)
    incoming = edits(original, tokens(candidate, path))
    existing = edits(original, tokens(current, path))
    combined = list(existing)
    for change in incoming:
        if change in existing:
            continue
        if any(overlap(change, other) for other in existing):
            raise ValueError(f"Concurrent content overlaps the 214 patch: {path}")
        combined.append(change)
    result, cursor = [], 0
    for start, end, replacement in sorted(combined, key=lambda x: (x[0], x[0] != x[1])):
        result.extend(original[cursor:start])
        result.extend(replacement)
        cursor = end
    result.extend(original[cursor:])
    return "".join(result)


def seo_tags(text):
    pattern = (r"<meta\b[^>]*>|<link\b[^>]*rel=['\"]canonical['\"][^>]*>"
               r"|<title>.*?</title>"
               r"|<script\b[^>]*type=['\"]application/ld\+json['\"][^>]*>.*?</script>")
    return re.findall(pattern, text, flags=re.I | re.S)


def noindex(text):
    marker = '<meta name="robots" content="noindex,follow">'
    pattern = r"<meta\b(?=[^>]*\bname=['\"]robots['\"])[^>]*>"
    if re.search(pattern, text, flags=re.I):
        return re.sub(pattern, marker, text, flags=re.I)
    return replace_once(text, "</head>", marker + "</head>", "archive robots")


def adapt(text, product, filename, archive):
    if filename == "sw.js":
        text = cache_name(text, product["archiveCache" if archive else "canonicalCache"])
        if product["id"] == "frame":
            old = "(key.startsWith('frame-studio-offline-')||key.startsWith('frame-ordinary-214-'))"
            prefix = "frame-studio-archive-3-" if archive else "frame-studio-canonical-"
            text = replace_once(text, old, f"key.startsWith('{prefix}')", "Frame v8 cache scope")
            # The final v8 current-cache fetch fallback remains otherwise verbatim.
    if not archive:
        return text
    if product["id"] == "stillwork":
        text = text.replace("../assets/fonts/", "../../../../assets/fonts/")
    if product["id"] == "photography":
        if filename.endswith(".html"):
            text = text.replace('href="assets/', 'href="../assets/')
            text = text.replace('src="assets/', 'src="../assets/')
            text = text.replace('href="style.css', 'href="../style.css')
        elif filename == "app.js":
            text = replace_once(
                text, "const photoSource=p=>(p.image||'assets/'+p.id+'.jpg');",
                "const photoSource=p=>'../'+(p.image||'assets/'+p.id+'.jpg');",
                "MANRI archive photograph path",
            )
        elif filename == "sw.js":
            text = text.replace('"assets/', '"../assets/').replace('"style.css', '"../style.css')
    return noindex(text) if filename.endswith(".html") else text


def relative(target, directory):
    return posixpath.relpath(target, directory)


def archive_readme(product, config, manifest):
    directory = product["archiveRoot"]
    runtime = "./demo/" if product["id"] == "stillwork" else "./"
    previous = relative(product["previousArchive"], directory) + "/"
    handoff = relative(config["handoff"], directory)
    validation = relative(config["validation"], directory)
    patch = relative(manifest["patch"], directory)
    seal = relative("docs/reviews/v08/ordinary-cold-211/phase1-sealed.md", directory)
    poster = relative(product["poster"], directory)
    extra = ""
    if product["id"] == "bookshop":
        package = relative(config["portable"]["destination"], directory)
        extra = f"\n[Complete portable app, 13 original entries]({package}). The ZIP is copied unchanged from the final 214 distribution.\n"
    return (
        f"# {product['name']} — Refinement {product['version']}\n\n"
        f"[Open this version]({runtime}) · [Previous version {product['previousVersion']}]({previous})\n\n"
        f"{product['summary']}\n\n"
        f"Source: the frozen ordinary214 selected tree, based on commit "
        f"`{manifest['inputCommit']}`. [Builder handoff]({handoff}) · "
        f"[Complete source patch]({patch}) · [Native validation]({validation}).\n\n"
        f"[Final rendered capture]({poster}) uses the complete original fixture identified in the handoff. "
        "The screenshot and portable files retain their original bytes. New archive adapters are limited "
        "to asset paths, archive indexing, and service-worker cache scope.\n\n"
        f"Independent review for this version is pending. The [211 sealed review]({seal}) and all older "
        "scores remain attached to their original versions.\n"
        f"{extra}"
    )


def public_poster(product):
    return "docs/work/assets/ordinary-214/" + Path(product["poster"]).name


def update_gallery(text, products):
    for product in products:
        old = product["oldPoster"]
        matches = [m for m in re.finditer(r"<article\b[^>]*>.*?</article>", text, re.S)
                   if ('src="' + old + '"') in m.group(0)]
        if len(matches) != 1:
            raise ValueError(f"Expected one current gallery card: {product['id']}")
        match = matches[0]
        block = match.group(0)
        new_src = relative(public_poster(product), "docs/work")
        block = replace_once(block, 'src="' + old + '"', 'src="' + new_src + '"', product["id"])
        block, count = re.subn(
            r"<img\b[^>]*>",
            lambda img: re.sub(r'\balt="[^"]*"', 'alt="' + html.escape(product["alt"], quote=True) + '"',
                       re.sub(r'\bheight="\d+"', 'height="900"',
                       re.sub(r'\bwidth="\d+"', 'width="1440"', img.group(0)))),
            block,
        )
        if count != 1:
            raise ValueError(f"Expected one poster image: {product['id']}")
        if product["id"] == "bookshop":
            block = replace_once(block, "plain-brief-bookshop/refinement-17/",
                                 "plain-brief-bookshop/refinement-18/", "Bookshop card")
        text = text[:match.start()] + block + text[match.end():]
    return replace_once(
        text, '"url":"https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-17/"',
        '"url":"https://susuky.github.io/productive-ui/studies/plain-brief-bookshop/refinement-18/"',
        "Bookshop gallery structured data",
    )


def update_book_entry(text, product, config):
    poster = relative(public_poster(product), "docs/studies/plain-brief-bookshop")
    text = text.replace("../../work/assets/bookshop17.jpg", poster)
    text = text.replace("/work/assets/bookshop17.jpg", "/work/assets/ordinary-214/" + Path(product["poster"]).name)
    if text.count('href="refinement-17/"') != 2:
        raise ValueError("Bookshop entry: expected the two current app links")
    text = text.replace('href="refinement-17/"', 'href="refinement-18/"')
    text = replace_once(text, 'href="packages/bookshop-refinement-17-offline.zip"',
                        'href="packages/bookshop-refinement-18-offline.zip"', "Bookshop portable entry")
    report = "https://github.com/susuky/productive-ui/blob/main/" + config["handoff"]
    addition = (
        '<p>Current <a href="refinement-18/">Refinement18</a> adds an addressable catalogue, '
        'compact book rows and direct original-cover downloads. Collection feedback stays with '
        'the queue; validation appears inside the active form, and Save returns focus to the matching book. '
        'The complete 13-file portable app retains fonts, licences, attribution and catalogue assets. '
        f'<a href="{report}">Matched captures and complete native operating evidence</a> '
        'record the final 214 source and its offline, restoration and continued-save paths.</p>'
    )
    text = replace_once(text, "<section><h2>Inspect the complete work.</h2>",
                        "<section><h2>Inspect the complete work.</h2>" + addition, "Bookshop current account")
    return replace_once(text, "<p>Current Refinement17",
                        '<p><a href="refinement-17/">Refinement17</a>', "Bookshop historical 17")


def update_readme(text, language, config):
    heading = "## 從普通需求到實際可用的產品" if language == "zh" else "## From a brief to something you can use"
    start = text.index(heading)
    end = text.index("\n## ", start + len(heading))
    section = text[start:end]
    section = section.replace("plain-brief-bookshop/refinement-17/", "plain-brief-bookshop/refinement-18/")
    section = section.replace("docs/reviews/v08/ordinary-evolution-206/index.md", config["handoff"])
    section = section.replace("docs/reviews/v08/frame-evolution-207/report.md", config["handoff"])
    if language == "zh":
        section = section.replace("探索攝影服務，帶著自己的參考圖片準備詢問內容。",
                                  "帶著原始參考圖準備詢問，並在攝影師工作區安排後續聯絡。")
    else:
        section = section.replace("Explore a photography studio and prepare an inquiry with your own reference images.",
                                  "Prepare an inquiry with original reference images, then manage follow-up in the photographer workspace.")
    return text[:start] + section + text[end:]


def planned_publication(root, config):
    manifest = read_json(root / config["sourceManifest"])
    validation = read_json(root / config["validation"])
    (root / config["handoff"]).read_text(encoding="utf-8")
    ids = {p["id"] for p in config["products"]}
    if (manifest["inputCommit"] != config["baselineCommit"]
            or validation["sourceInput"] != manifest["inputCommit"]
            or validation["selectedSource"] != manifest["selected"]
            or set(validation["completeProducts"]) != ids):
        raise ValueError("The configured final handoff does not match these five source inputs")
    if validation["sourceFiles"] != len(manifest["files"]) or len(manifest["files"]) != 20:
        raise ValueError("Expected the final 20 changed source files")
    if any(row["exitCode"] != 0 for row in validation["syntaxChecks"]):
        raise ValueError("The handoff contains a failed source syntax result")
    expected_sources = {p["sourceDir"] + "/" + f for p in config["products"] for f in p["files"]}
    if any(row["path"] not in expected_sources or row["deleted"] for row in manifest["files"]):
        raise ValueError("A final source change is outside the explicit runtime inventory")
    screenshots = set(read_json(root / config["screenshotIndex"]))
    baseline, selected = root / manifest["baseline"], root / manifest["selected"]
    plan = {}

    def add(path, data, source, operation):
        target = root / path
        before = target.read_bytes() if target.is_file() else None
        if before == data:
            return
        if path in plan:
            raise ValueError(f"Duplicate publication target: {path}")
        plan[path] = {"data": data, "before": before, "source": source, "operation": operation}

    for product in config["products"]:
        if (root / product["archiveRoot"]).exists():
            raise ValueError(f"New version directory already exists: {product['archiveRoot']}")
        for filename in product["files"]:
            source_path = product["sourceDir"] + "/" + filename
            candidate = (selected / source_path).read_bytes().decode("utf-8")
            archived = adapt(candidate, product, filename, True)
            add(product["archiveDir"] + "/" + filename, archived.encode("utf-8"),
                manifest["selected"] + "/" + source_path, "new archive; explicit path/cache/indexing adapters")
            if product["canonicalDir"]:
                target = product["canonicalDir"] + "/" + filename
                current = read_text(root / target)
                base = read_text(baseline / source_path)
                incoming = adapt(candidate, product, filename, False)
                if filename == "sw.js":
                    base = cache_name(base, product["previousCache"])
                merged = merge_text(base, incoming, current, target)
                if filename == "index.html" and product["id"] in {"morrow", "frame"}:
                    if seo_tags(merged) != seo_tags(current):
                        raise ValueError(f"Current stable SEO changed during merge: {target}")
                    if 'content="index,follow,max-image-preview:large"' not in merged:
                        raise ValueError(f"Current stable indexability is missing: {target}")
                add(target, merged.encode("utf-8"), manifest["selected"] + "/" + source_path,
                    "three-way merge: frozen base + selected 214 + current stable")
        add(product["archiveRoot"] + "/README.md",
            archive_readme(product, config, manifest).encode("utf-8"), config["handoff"], "new version account")
        if product["poster"] not in screenshots:
            raise ValueError(f"Poster is absent from the final screenshot index: {product['poster']}")
        add(public_poster(product), (root / product["poster"]).read_bytes(),
            product["poster"], "exact original screenshot; original filename")

    portable = config["portable"]
    if portable["source"] != manifest["portablePackage"]:
        raise ValueError("Portable source differs from the final source manifest")
    package = (root / portable["source"]).read_bytes()
    with zipfile.ZipFile(io.BytesIO(package)) as archive:
        entries = [info.filename for info in archive.infolist() if not info.is_dir()]
    if len(entries) != portable["entries"] or len(validation["portableEntries"]) != portable["entries"]:
        raise ValueError("The final Bookshop package must contain all 13 original entries")
    add(portable["destination"], package, portable["source"], "exact final ZIP; retained original entry names")

    gallery = "docs/work/index.html"
    add(gallery, update_gallery(read_text(root / gallery), config["products"]).encode("utf-8"),
        config["handoff"], "replace only the five existing product cards and Bookshop structured URL")
    book = next(p for p in config["products"] if p["id"] == "bookshop")
    entry = "docs/studies/plain-brief-bookshop/index.html"
    add(entry, update_book_entry(read_text(root / entry), book, config).encode("utf-8"),
        config["handoff"], "advance current entry; retain the previous accounts and scores")
    for path, language in [("README.md", "en"), ("README.zh-TW.md", "zh")]:
        add(path, update_readme(read_text(root / path), language, config).encode("utf-8"),
            config["handoff"], "current-work section only; historical review tables retained")
    return manifest, entries, plan


def patch_text(plan):
    chunks = []
    for path, item in sorted(plan.items()):
        before = item["before"]
        after = item["data"]
        if Path(path).suffix.lower() in {".jpg", ".jpeg", ".png", ".zip"}:
            chunks.append(f"Binary copy: {item['source']} -> {path} ({len(after)} bytes)\n")
            continue
        for line in difflib.unified_diff(
            [] if before is None else before.decode("utf-8").splitlines(True),
            after.decode("utf-8").splitlines(True),
            fromfile="/dev/null" if before is None else "a/" + path, tofile="b/" + path,
        ):
            chunks.append(line if line.endswith("\n") else line + "\n\\ No newline at end of file\n")
    return "".join(chunks)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parents[4])
    parser.add_argument("--config", type=Path, default=DEFAULT_CONFIG)
    parser.add_argument("--output", type=Path)
    parser.add_argument("--apply", action="store_true",
                        help="apply the already-reviewed planned-files.json target list")
    args = parser.parse_args()
    root = args.root.resolve()
    config = read_json(args.config)
    output = args.output or root / config["output"]
    if not output.is_absolute():
        output = root / output
    reviewed = read_json(output / "planned-files.json") if args.apply else None
    manifest, entries, plan = planned_publication(root, config)
    listing = {
        "publication": config["publication"], "sourceManifest": config["sourceManifest"],
        "handoff": config["handoff"], "baselineCommit": manifest["inputCommit"],
        "portableEntries": entries,
        "files": [{"path": path, "action": "create" if item["before"] is None else "update",
                   "source": item["source"], "operation": item["operation"],
                   "beforeBytes": None if item["before"] is None else len(item["before"]),
                   "afterBytes": len(item["data"])} for path, item in sorted(plan.items())],
    }
    if args.apply:
        if reviewed["publication"] != config["publication"] or \
                [r["path"] for r in reviewed["files"]] != [r["path"] for r in listing["files"]]:
            raise ValueError("The proposed path list changed; review a fresh dry run")
        if (output / "applied.json").exists():
            raise ValueError("This publication output already contains an applied receipt")
        # Snapshot every existing target before the first canonical write.
        for path, item in sorted(plan.items()):
            if item["before"] is not None:
                snapshot = output / "before" / path
                snapshot.parent.mkdir(parents=True, exist_ok=True)
                snapshot.write_bytes(item["before"])
        for path, item in sorted(plan.items()):
            target = root / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(item["data"])
        (output / "applied.json").write_text(json.dumps(listing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print(f"Applied {len(plan)} reviewed files; before snapshots: {output / 'before'}")
        return
    output.mkdir(parents=True, exist_ok=True)
    (output / "proposed.patch").write_text(patch_text(plan), encoding="utf-8")
    (output / "planned-files.json").write_text(json.dumps(listing, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Dry run: {len(plan)} proposed files")
    print(output / "proposed.patch")
    print(output / "planned-files.json")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, KeyError, zipfile.BadZipFile) as error:
        print(f"Publication stopped: {error}", file=sys.stderr)
        raise SystemExit(1)
