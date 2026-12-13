#!/usr/bin/env python3
"""Find focused Apple guidance and read the current official source. Stdlib only."""
import argparse
import json
import re
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

INDEX = Path(__file__).resolve().parents[1] / "data" / "apple-guidance.json"
PLATFORMS = {"iphone": "ios", "ios": "ios", "ipad": "ipados",
             "ipados": "ipados", "mac": "macos", "macos": "macos"}
FRAMEWORKS = {"swiftui", "uikit", "appkit", "flutter", "react-native", "tauri", "electron", "widgetkit", "activitykit"}
STOP = {"a", "an", "the", "and", "or", "for", "of", "to", "in", "on",
        "with", "our", "app", "should", "when", "at", "is", "it"}


def platform(value):
    result = PLATFORMS.get(value.casefold())
    if not result:
        raise argparse.ArgumentTypeError("Choose iPhone/iOS, iPad/iPadOS, or Mac/macOS.")
    return result


def framework(value):
    result = value.casefold().replace("reactnative", "react-native")
    if result not in FRAMEWORKS:
        raise argparse.ArgumentTypeError("Choose SwiftUI, UIKit, AppKit, Flutter, React-Native, Tauri, Electron, WidgetKit, or ActivityKit.")
    return result


INFLECTIONS = {
    "editing": "edit", "editable": "edit", "edited": "edit", "editors": "editor",
    "saving": "save", "saved": "save", "changes": "change",
    "windows": "window", "documents": "document", "fields": "field",
    "views": "view", "keyboards": "keyboard", "menus": "menu", "buttons": "button",
}


def words(value):
    tokens = re.findall(r"[a-z0-9]+|[\u3400-\u9fff]+", value.casefold())
    return {INFLECTIONS.get(token, token) for token in tokens} - STOP


def applies(entry, selected_platform, selected_framework):
    return (not selected_platform or not entry["platforms"] or
            selected_platform in entry["platforms"]) and (
            not selected_framework or entry["framework"] in ("design", selected_framework))


def lookup(entries, query, selected_platform, selected_framework, topic, entry_id, limit):
    terms = words(query)
    matches = []
    for entry in entries:
        if not applies(entry, selected_platform, selected_framework):
            continue
        if topic and topic not in entry["topics"]:
            continue
        if entry_id and entry["id"] != entry_id:
            continue
        keywords = words(" ".join(entry["keywords"]))
        title = words(entry["title"])
        detail = words(entry["applies_when"] + " " + " ".join(entry["review_actions"]))
        found = sorted(terms & (keywords | title | detail))
        if terms and not found and not entry_id:
            continue
        rank = sum(5 * (t in keywords) + 3 * (t in title) + (t in detail) for t in found)
        rank += 1 if selected_framework == entry["framework"] else 0
        exact_topic = bool(terms) and (
            terms == words(entry["id"]) or terms == words(entry["title"]))
        matches.append((exact_topic, rank, entry["id"], {**entry, "matched_terms": found}))
    matches.sort(key=lambda item: (-item[0], -item[1], item[2]))
    return [item[3] for item in matches[:limit]]


def read_source(entry, timeout, include_article=False):
    request = urllib.request.Request(entry["reading_url"],
                                    headers={"Accept": "text/markdown"})
    with urllib.request.urlopen(request, timeout=timeout) as response:
        raw = response.read()
        status, resolved = response.status, response.url
    text = raw.decode("utf-8")
    header = re.match(r"\s*<!--\s*(\{.*?\})\s*-->", text, re.S)
    metadata = json.loads(header.group(1)) if header else {}
    body = text[header.end():] if header else text
    if not body.lstrip().startswith("#"):
        raise ValueError("The source did not return its Markdown article.")
    return {
        "read_at": datetime.now(timezone.utc).isoformat(),
        "url": resolved,
        "http_status": status,
        "bytes_read": len(raw),
        "article_characters": len(body),
        "title": metadata.get("title"),
        "framework": metadata.get("framework"),
        "availability": metadata.get("availability", []),
        "document_type": metadata.get("documentType"),
        "outline": re.findall(r"^#{1,3} (.+)$", body, re.M),
        **({"article": body} if include_article else {}),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("query", nargs="*", help="Problem terms, English or Traditional Chinese.")
    parser.add_argument("--platform", type=platform)
    parser.add_argument("--framework", type=framework)
    parser.add_argument("--topic", help="Focused review topic or an Apple HIG category, e.g. accessibility, widgets, components.")
    parser.add_argument("--id", dest="entry_id", help="Retrieve one stable index entry.")
    parser.add_argument("--limit", type=int, default=5)
    parser.add_argument("--read", action="store_true", help="Read each current official Markdown page.")
    parser.add_argument("--article", action="store_true", help="Include current Markdown text; combines with --read for the selected results.")
    parser.add_argument("--cache-dir", type=Path,
                        help="Save complete official reads in this project directory for later local review.")
    parser.add_argument("--offline", action="store_true",
                        help="Read the selected saved articles without making network requests; requires --cache-dir.")
    parser.add_argument("--timeout", type=float, default=20)
    parser.add_argument("--format", choices=["text", "json"], default="text")
    args = parser.parse_args()
    if args.limit < 1:
        parser.error("--limit must be positive")
    if args.offline and not args.cache_dir:
        parser.error("--offline requires --cache-dir")
    data = json.loads(INDEX.read_text(encoding="utf-8"))
    query = " ".join(args.query)
    catalog = json.loads(INDEX.with_name("apple-topics.json").read_text())
    known = {entry["id"] for entry in data["entries"]
             if applies(entry, args.platform, args.framework)}
    for item in catalog["entries"]:
        if item["id"] in known:
            continue
        data["entries"].append({
            **item, "platforms": [], "framework": "design", "applicability_status": "Read the official platform subsection before applying a catalog topic.",
            "topics": [item["category"], item["id"], "components" if item["category"] in {
                "content", "layout-and-organization", "menus-and-actions", "navigation-and-search",
                "presentation", "selection-and-input", "status", "system-experiences"} else item["category"]],
            "keywords": item["title"].lower().split() + [item["id"]],
            "applies_when": "Use when reviewing " + item["title"].lower() + ". Read the current page and select its supported platform subsection.",
            "review_actions": [
                "Read this topic and its platform-specific guidance before choosing the implementation.",
                "Operate the relevant control or system experience in the target runtime, including the return or recovery path.",
                "Record the actual behavior beside the cited rule and the project's installed framework/SDK version."
            ], "catalog_source": catalog["source"], "indexed_at": catalog["reviewed_at"]
        })
    results = lookup(data["entries"], query, args.platform, args.framework,
                     args.topic, args.entry_id, args.limit)
    implementation = None
    routes_file = INDEX.with_name("apple-frameworks.json")
    if args.framework and routes_file.exists():
        implementation = json.loads(routes_file.read_text()).get(args.framework)
    failed = False
    if args.read or args.article or args.offline:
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
                        }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
                        read["cache_path"] = str(cache_file)
                if not args.article:
                    read.pop("article", None)
                entry["source_read"] = read
            except (OSError, ValueError, KeyError, urllib.error.URLError) as error:
                entry["source_read"] = {"error": str(error), "url": entry["reading_url"],
                                        "access": "saved" if args.offline else "live"}
                failed = True
    output = {"query": query, "platform": args.platform, "framework": args.framework,
              "topic": args.topic, "implementation_route": implementation, "catalog_indexed_at": catalog["reviewed_at"], "index_reviewed_at": data["reviewed_at"],
              "result_count": len(results), "results": results}
    if args.format == "json":
        print(json.dumps(output, ensure_ascii=False, indent=2))
    elif not results:
        print("No indexed match. Broaden the terms or use --topic navigation/windows/input/system.")
    else:
        if implementation:
            print("\nImplementation route: " + implementation["boundary"])
            for action in implementation["review_actions"]:
                print("  - " + action)
            for url in implementation["sources"]:
                print("Framework source: " + url)
        for entry in results:
            print(f'\n{entry["id"]}: {entry["title"]}')
            print("Applies: " + entry["applies_when"])
            print("Review actions (operate and record each outcome):")
            for action in entry["review_actions"]:
                print("  - " + action)
            print("Apple source: " + entry["source_url"])
            print("Readable source: " + entry["reading_url"])
            print(("Source last inspected: " + entry["verified_at"]) if "verified_at" in entry else ("Topic URL indexed: " + entry.get("indexed_at", catalog["reviewed_at"])))
            if "source_read" in entry:
                read = entry["source_read"]
                if "error" in read:
                    print("Source read failed: " + read["error"])
                else:
                    label = "Saved source, originally read" if read["access"] == "saved" else "Live source"
                    print(f'{label}: HTTP {read["http_status"]}; {read["bytes_read"]} bytes; {read["read_at"]}')
                    if args.article:
                        print(read.get("article", ""))
                    if read["availability"]:
                        print("API availability: " + "; ".join(read["availability"]))
    return 1 if failed else (0 if results else 2)


if __name__ == "__main__":
    sys.exit(main())
