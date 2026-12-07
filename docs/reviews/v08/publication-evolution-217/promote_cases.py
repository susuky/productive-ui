#!/usr/bin/env python3
"""Prepare or apply the bounded Atlas/Kanso publication from per-product releases."""
from __future__ import annotations

import argparse
from datetime import datetime, timezone
import difflib
import html
import json
from pathlib import Path
import re
import shutil
import struct

CANONICAL = (
    "docs/cases/product-data.js",
    "docs/cases/products.js",
    "docs/cases/index.html",
    "docs/work/index.html",
)
OUTPUT = "evidence/v08/publication-evolution-217"


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def module_name(value):
    return str(value or "").rsplit("/", 1)[-1]


def png_size(path):
    with path.open("rb") as stream:
        header = stream.read(24)
    require(header[:8] == b"\x89PNG\r\n\x1a\n", f"Expected original PNG: {path}")
    return struct.unpack(">II", header[16:24])


def json_text(value):
    return json.dumps(value, ensure_ascii=False, indent=2) + "\n"


def replace_once(text, old, new):
    require(text.count(old) == 1, f"Expected one source anchor: {old[:90]}")
    return text.replace(old, new, 1)


def inner(text, element_id, value):
    pattern = re.compile(
        r'(<(?P<tag>[a-z][a-z0-9]*)\b[^>]*\bid="'
        + re.escape(element_id)
        + r'"[^>]*>).*?(</(?P=tag)>)',
        re.S,
    )
    text, count = pattern.subn(lambda m: m.group(1) + value + m.group(3), text)
    require(count == 1, f"Expected one element: {element_id}")
    return text


def attributes(tag, values):
    for name, value in values.items():
        value = html.escape(str(value), quote=True)
        pattern = r'\b' + re.escape(name) + r'="[^"]*"'
        if re.search(pattern, tag):
            tag = re.sub(pattern, lambda _: name + '="' + value + '"', tag, count=1)
        else:
            tag = tag[:-1] + " " + name + '="' + value + '">'
    return tag


def element_attributes(text, element_id, values):
    pattern = r'<[a-z][a-z0-9]*\b[^>]*\bid="' + re.escape(element_id) + r'"[^>]*>'
    text, count = re.subn(pattern, lambda m: attributes(m.group(), values), text)
    require(count == 1, f"Expected one element: {element_id}")
    return text


def bullets(items):
    return "".join("<li>" + html.escape(item) + "</li>" for item in items)


def links(items):
    return "".join(
        '<a href="' + html.escape(item["href"], quote=True) + '">'
        + html.escape(item["label"]) + "</a>" for item in items
    )


def validate_and_build(repo, config, key, item, old):
    proof = read_json(repo / item["proof"])
    deployment = read_json(repo / item["deployment"])
    browser = read_json(repo / item["browser"])
    expected = item["module"]
    release = item["release"]
    require(proof.get("complete") is True, f"{key}: native proof is incomplete")
    require(module_name(proof.get("entry")) == expected, f"{key}: native-proof entry differs")
    require(deployment.get("complete", True) is True, f"{key}: deployment is incomplete")
    require(
        module_name(deployment.get("module") or deployment.get("entry")) == expected,
        f"{key}: deployment entry differs",
    )
    require(browser.get("status") == 200, f"{key}: served-browser HTTP status is not 200")
    require(browser.get("exactEntriesLoaded") is True, f"{key}: served entry is not confirmed")
    require(browser.get("pageErrors") == [], f"{key}: served browser records page errors")
    require(
        expected in [module_name(path) for path in browser.get("scripts", [])],
        f"{key}: expected module was not loaded by the browser",
    )
    if item.get("settledCapture"):
        settled = read_json(repo / item["settledCapture"])
        require(settled.get("complete") is True, f"{key}: settled capture is incomplete")

    require("currentPublication" not in old, f"{key}: a currentPublication already exists")
    destination = item["caseDirectory"]
    require(not (repo / destination).exists(), f"Case directory already exists: {destination}")
    case_url = str(Path(destination).relative_to("docs/cases"))
    views, image_copies = [], []
    for pair in item["views"]:
        width, height = png_size(repo / pair["before"])
        require(
            (width, height) == png_size(repo / pair["after"]),
            f"{key}/{pair['size']}: paired screenshot dimensions differ",
        )
        view = {
            "id": pair["id"], "label": pair["label"], "width": width, "height": height,
            "description": pair["description"],
            "before": case_url + "/before-" + pair["size"] + ".png",
            "after": case_url + "/after-" + pair["size"] + ".png",
            "beforeRevision": item["beforeRevision"],
            "afterRevision": "Deployed " + release + " · " + expected,
            "originalBefore": pair["before"], "originalAfter": pair["after"],
        }
        views.append(view)
        for phase in ("before", "after"):
            image_copies.append({
                "source": pair[phase],
                "destination": "docs/cases/" + view[phase],
            })

    require([p["size"] for p in item["views"]] == ["desktop", "phone"],
            f"{key}: this publication expects one desktop and one phone pair")
    fields = ("task", "capture", "changes", "checks", "kept", "iteration", "method", "review")
    publication = {field: item[field] for field in fields}
    publication.update({
        "release": release,
        "report": case_url + "/README.md",
        "beforeCommit": item["beforeRevision"],
        "afterCommit": "Deployed " + release + " · " + expected + " · " + deployment["at"],
        "viewIds": [view["id"] for view in views],
        "defaultViews": {pair["size"]: pair["id"] for pair in item["views"]},
        "evidence": [
            {"label": e["label"], "href": config["repositoryUrl"] + e["path"]}
            for e in item["evidence"]
        ] + [
            {"label": "Earlier publication and its recorded scores",
             "href": "?case=" + key + "&view=" + old["defaultViews"]["desktop"] + "&mode=after"}
        ],
    })
    updated = dict(old)
    updated["views"] = views + old["views"]
    updated["currentPublication"] = publication

    pairing = {
        "product": key, "release": release, "module": expected,
        "proof": item["proof"], "deployment": item["deployment"], "browser": item["browser"],
        "capture": item["capture"], "views": views,
    }
    readme = [
        "# " + item["title"] + " — " + release.replace("-", " "), "",
        item["task"], "",
        "**Deployed frontend:** \x60" + expected + "\x60 · " + deployment["at"] + ".",
        "**Independent UI score:** not yet assigned for " + release + ".", "",
        "## What changed", "",
        *["- " + text for text in item["changes"]], "",
        "## Matched views", "", item["capture"], "",
        "| Viewport | Before | After |",
        "| --- | --- | --- |",
        *[
            "| " + str(view["width"]) + " × " + str(view["height"])
            + " | [Before](before-" + pair["size"] + ".png)"
            + " | [After](after-" + pair["size"] + ".png) |"
            for pair, view in zip(item["views"], views)
        ], "",
        "Images are exact copies of the original source PNGs. "
        "[Paired-view record](paired-views.json) maps each published image to its source.", "",
        "## Operated result", "",
        *["- " + text for text in item["checks"]], "",
        "**Kept:** " + item["kept"], "",
        "## Exact implementation and evidence", "",
        *["- [" + e["label"] + "](" + config["repositoryUrl"] + e["path"] + ")"
          for e in item["evidence"]], "",
        "## Earlier publication", "",
        "[Original case, screenshots and recorded judgments]("
        + config["repositoryUrl"] + "docs/cases/" + old["report"] + "). "
        "Historical views retain their existing labels, metadata and scores in the case selector.", "",
    ]
    return updated, publication, views, image_copies, {
        destination + "/README.md": "\n".join(readme),
        destination + "/paired-views.json": json_text(pairing),
    }


def update_renderer(text):
    old = "  const { product, view, mode } = state;"
    new = (
        "  const { product: storedProduct, view, mode } = state;\n"
        "  const product = storedProduct.currentPublication?.viewIds.includes(view.id)\n"
        "    ? { ...storedProduct, ...storedProduct.currentPublication }\n"
        "    : storedProduct;"
    )
    text = replace_once(text, old, new)
    old = "const preferred = product.defaultViews?.[size] || size;"
    new = "const preferred = product.currentPublication?.defaultViews?.[size] || product.defaultViews?.[size] || size;"
    require(text.count(old) == 2, "Expected both viewport-default selections")
    return text.replace(old, new)


def update_case_page(text, config, publications, new_views, old_cases):
    item = config["products"]["atlas"]
    publication = publications["atlas"]
    desktop = new_views["atlas"][0]
    for element_id, value in (
        ("product-task", publication["task"]), ("capture-note", publication["capture"]),
        ("preserved", publication["kept"]), ("iteration", publication["iteration"]),
        ("method", publication["method"]), ("review-verdict", publication["review"]),
    ):
        text = inner(text, element_id, html.escape(value))
    text = inner(text, "changes", bullets(publication["changes"]))
    text = inner(text, "checks", bullets(publication["checks"]))
    text = inner(text, "revisions",
                 "<dt>Before revision</dt><dd>" + html.escape(desktop["beforeRevision"])
                 + "</dd><dt>After revision</dt><dd>" + html.escape(desktop["afterRevision"]) + "</dd>")
    text = inner(text, "evidence-links", links(publication["evidence"]))
    options = "".join(
        '<option value="' + html.escape(view["id"], quote=True) + '">'
        + html.escape(view["label"]) + "</option>" for view in new_views["atlas"]
    )
    text = replace_once(text, '<select id="view-select">', '<select id="view-select">' + options)
    for phase in ("before", "after"):
        text = element_attributes(text, phase + "-link", {"href": desktop[phase]})
        text = element_attributes(text, phase + "-image", {
            "src": desktop[phase], "width": desktop["width"], "height": desktop["height"],
            "alt": phase.title() + ": Training Atlas — " + desktop["description"],
        })
    text = element_attributes(text, "full-size-link", {"href": desktop["after"]})
    text = element_attributes(text, "report-link", {
        "href": config["repositoryUrl"] + "docs/cases/" + publication["report"],
    })
    text = re.sub(r'(<span class="shot-size">).*?(</span>)',
                  lambda m: m.group(1) + str(desktop["width"]) + " × "
                  + str(desktop["height"]) + m.group(2), text)
    def noscript(match):
        block = match.group()
        for key in ("atlas", "kanso"):
            block = replace_once(
                block, config["repositoryUrl"] + "docs/cases/" + old_cases[key]["report"],
                config["repositoryUrl"] + "docs/cases/" + publications[key]["report"],
            )
            block = replace_once(block, html.escape(old_cases[key]["task"]),
                                 html.escape(publications[key]["task"]))
        return block
    text, count = re.subn(r"<noscript>.*?</noscript>", noscript, text, flags=re.S)
    require(count == 1, "Expected the existing no-script case index")
    return text


def update_gallery(text, config, new_views):
    for key, search in (("atlas", "training atlas"), ("kanso", "kanso writing")):
        desktop = new_views[key][0]
        pattern = r'(<article\b[^>]*data-search="' + search + r'[^"]*"[^>]*>)(.*?)(</article>)'
        def replace_card(match):
            body, count = re.subn(r"<img\b[^>]*>", lambda image: attributes(image.group(), {
                "src": "../cases/" + desktop["after"],
                "width": desktop["width"], "height": desktop["height"],
                "alt": config["products"][key]["posterAlt"],
            }), match.group(2))
            require(count == 1, f"{key}: expected one gallery poster")
            return match.group(1) + body + match.group(3)
        text, count = re.subn(pattern, replace_card, text, flags=re.S)
        require(count == 1, f"{key}: expected one gallery card")
    return text


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo", type=Path, default=Path(__file__).resolve().parents[4])
    parser.add_argument("--manifest", type=Path,
                        default=Path(__file__).with_name("publication-inputs.json"))
    parser.add_argument("--apply", action="store_true")
    args = parser.parse_args()
    repo = args.repo.resolve()
    config = read_json(args.manifest)
    require(set(config["products"]) == {"atlas", "kanso"}, "Expected only Atlas and Kanso")
    before = {path: (repo / path).read_text(encoding="utf-8") for path in CANONICAL}
    data = before[CANONICAL[0]]
    decoder = json.JSONDecoder()
    replacements, publications, new_views, old_cases, copies, created = [], {}, {}, {}, [], {}
    matches = list(re.finditer(r'(?m)^  \{\n    "id": "(atlas|kanso)",', data))
    require(len(matches) == 2, "Expected the existing Atlas and Kanso data objects")
    for match in matches:
        key = match.group(1)
        start = match.start() + 2
        old, end = decoder.raw_decode(data, start)
        old_cases[key] = old
        updated, publication, views, image_copies, files = validate_and_build(
            repo, config, key, config["products"][key], old)
        replacements.append((start, end, json.dumps(updated, ensure_ascii=False, indent=2).replace("\n", "\n  ")))
        publications[key], new_views[key] = publication, views
        copies.extend(image_copies)
        created.update(files)
    for start, end, value in reversed(replacements):
        data = data[:start] + value + data[end:]
    proposed = {
        CANONICAL[0]: data,
        CANONICAL[1]: update_renderer(before[CANONICAL[1]]),
        CANONICAL[2]: update_case_page(before[CANONICAL[2]], config, publications, new_views, old_cases),
        CANONICAL[3]: update_gallery(before[CANONICAL[3]], config, new_views),
        **created,
    }
    out = repo / OUTPUT
    out.mkdir(parents=True, exist_ok=True)
    patch = "".join("".join(difflib.unified_diff(
        before.get(path, "").splitlines(keepends=True), content.splitlines(keepends=True),
        fromfile="a/" + path if path in before else "/dev/null", tofile="b/" + path,
    )) for path, content in proposed.items())
    (out / "proposed.patch").write_text(patch, encoding="utf-8")
    plan = {
        "release": config["release"], "mode": "apply" if args.apply else "preview",
        "productReleases": {key: item["release"] for key, item in config["products"].items()},
        "textFiles": list(proposed), "imageCopies": copies,
        "priorViewCounts": {key: len(value["views"]) for key, value in old_cases.items()},
        "newViewCounts": {key: len(value) for key, value in new_views.items()},
        "proofs": {key: {field: item[field] for field in ("module", "proof", "deployment", "browser")}
                   for key, item in config["products"].items()},
    }
    (out / "planned-files.json").write_text(json_text(plan), encoding="utf-8")
    if args.apply:
        snapshot = out / "before"
        snapshot.mkdir(exist_ok=False)
        for path, content in before.items():
            target = snapshot / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        for item in copies:
            target = repo / item["destination"]
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(repo / item["source"], target)
        for path, content in proposed.items():
            target = repo / path
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text(content, encoding="utf-8")
        (out / "manifest-used.json").write_text(json_text(config), encoding="utf-8")
        (out / "applied.json").write_text(
            json_text({"at": datetime.now(timezone.utc).isoformat(), **plan}), encoding="utf-8")
    print(json.dumps({
        "mode": plan["mode"], "textFiles": plan["textFiles"],
        "imageCopies": len(copies), "preview": str(out / "proposed.patch"),
        "snapshot": str(out / "before") if args.apply else None,
    }, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
