#!/usr/bin/env python3
"""Add an optional attributed public Hallmark collection to the existing photo route."""
from pathlib import Path
from datetime import datetime,timezone
import json,difflib,ast
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/skill-evolution-152';E=R/'evidence/v08/skill-evolution-152'
catalog=R/'skills/productive-ui/scripts/design-catalog.py'
before=(E/'source-before/skills/productive-ui/scripts/design-catalog.py').read_text()
assert catalog.read_text()==before
helper='''def hallmark_selection(query, limit):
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
    selected = [{"metadata": row[3], "matched_terms": row[4]} for row in ranked[:limit]]
    collection = {
        "id": "hallmark", "name": "Hallmark curated Commons photographs",
        "repository": "https://github.com/Nutlope/hallmark", "metadata_url": metadata_url,
        "built": data.get("built"), "available_records": len(data["photos"]),
        "metadata_license": "MIT",
        "metadata_license_url": "https://github.com/Nutlope/hallmark/blob/main/LICENSE",
        "metadata_license_notice": (ROOT / "data" / "HALLMARK-MIT-LICENSE.txt").read_text(),
        "selection": "Rank actual query-term coverage, then the curator's original q label and filename. Image rights come from each current Commons record."
    }
    return collection, selected


'''
assert before.count('def photos(args):')==1
after=before.replace('def photos(args):',helper+'def photos(args):')
anchor='    params = {\n        "action": "query", "format": "json", "formatversion": 2,'
assert after.count(anchor)==1
after=after.replace(anchor,'    collection, selected = hallmark_selection(query, args.limit) if args.collection == "hallmark" else (None, [])\n'+anchor)
old='''    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    request = urllib.request.Request(url, headers={
        "User-Agent": "ProductiveUI-MediaBot/0.8 (+https://github.com/susuky/productive-ui)"
    })
    with urllib.request.urlopen(request, timeout=45) as response:
        data = json.load(response)
    if "error" in data:
        raise ValueError(data["error"].get("info", str(data["error"])))
    results = []
    for page in sorted(data.get("query", {}).get("pages", []), key=lambda item: item.get("index", 0)):
'''
new='''    if collection:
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
'''
assert after.count(old)==1
after=after.replace(old,new)
anchor='''        record["missing_provenance"] = [key for key in ("creator", "license", "license_url") if not record[key]]
        results.append(record)
'''
replacement='''        if collection:
            choice = curated[page["title"]]
            record["curation"] = {"collection": collection, "metadata": choice["metadata"]}
            record["matched_terms"] = choice["matched_terms"]
            record["unmatched_terms"] = sorted(words(query) - set(choice["matched_terms"]))
            resolved_titles.add(page["title"])
        record["missing_provenance"] = [key for key in ("creator", "license", "license_url") if not record[key]]
        results.append(record)
'''
assert after.count(anchor)==1
after=after.replace(anchor,replacement)
anchor='    rendered = json.dumps(result, ensure_ascii=False, indent=2) + "\\n"'
replacement='''    if collection:
        result["collection"] = collection
        matched = set().union(*(set(item["matched_terms"]) for item in results)) if results else set()
        result["unmatched_terms"] = sorted(words(query) - matched)
        result["unresolved_collection_titles"] = [title for title in curated if title not in resolved_titles]
    rendered = json.dumps(result, ensure_ascii=False, indent=2) + "\\n"'''
assert after.count(anchor)==1
after=after.replace(anchor,replacement)
anchor='    photo_parser.add_argument("--limit", type=int, default=6)'
assert after.count(anchor)==1
after=after.replace(anchor,'    photo_parser.add_argument("--collection", choices=["commons", "hallmark"], default="commons",\n                              help="Search Commons directly or Hallmark curated metadata with current Commons provenance.")\n'+anchor)
ast.parse(after)
reference=R/'skills/productive-ui/references/brand-production.md'
refbefore=(E/'source-before/skills/productive-ui/references/brand-production.md').read_text()
assert reference.read_text()==refbefore
anchor="Read the result's source page and license, then inspect the actual image before choosing its ID."
addition='''For a curated photographic starting point, search [Hallmark's public Commons collection](https://github.com/Nutlope/hallmark) through the same command:

```sh
python3 scripts/design-catalog.py photos pottery hands warm --collection hallmark \\
  --limit 4 --width 1600 --out project/assets/pottery-sources.json
```

This fetches the collection metadata, ranks its actual subject/tags and visual descriptors against the request, then retrieves current attribution and image URLs from Commons for the selected files. The result keeps the original curatorial description, palette, focal point when supplied, collection source and complete MIT notice. The curator's original quality label is a tie-breaker, not a product-design score. Read unmatched terms and inspect the real image; keep only photographs that fit the product. The existing `acquire` command carries all this provenance into the local asset record, and `materialize` retains it when changing the visual direction. This route uses the public metadata without installing another Skill or downloading the whole photo collection.

'''
assert refbefore.count(anchor)==1
refafter=refbefore.replace(anchor,addition+anchor)
license_path=R/'skills/productive-ui/data/HALLMARK-MIT-LICENSE.txt'
assert not license_path.exists()
license_text=(E/'HALLMARK-MIT-LICENSE.txt').read_text()
changes=[(catalog,before,after),(reference,refbefore,refafter),(license_path,'',license_text)]
for path,old,new in changes:
 if old:assert path.read_text()==old
 else:assert not path.exists()
for path,old,new in changes:
 path.write_text(new)
 out=E/'source-after'/path.relative_to(R);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(new)
(D/'source.patch').write_text(''.join(''.join(difflib.unified_diff(old.splitlines(True),new.splitlines(True),fromfile='a/'+str(path.relative_to(R)),tofile='b/'+str(path.relative_to(R)))) for path,old,new in changes))
(E/'changes.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':[str(path.relative_to(R)) for path,_,_ in changes],'newDefaultBehavior':False,'optionalCollection':'hallmark','providerProvenance':'Current Wikimedia Commons Imageinfo','downloadBehavior':'Only explicitly acquired selected assets; all curator/source/license fields preserved','entrySkillChanged':False},indent=2)+'\n')
print('CURATED_PHOTO_ROUTE_ADDED',len(changes),flush=True)
