"""Prepare the targeted stack-version repair without changing the shipping package."""
from pathlib import Path
import json,difflib,shutil
R=Path('/home/nvidia/ping/productive-ui');D=R/'docs/reviews/v08/skill-evolution-114';E=R/'evidence/v08/skill-evolution-114'
D.mkdir(parents=True,exist_ok=True);E.mkdir(parents=True,exist_ok=True)
rel=Path('skills/productive-ui/scripts/design-catalog.py')
before=(R/rel).read_text()
p=E/'before'/rel;p.parent.mkdir(parents=True,exist_ok=True);assert not p.exists();p.write_text(before)
needle='    terms = words(searchable)\n    results = []'
replacement='''    terms = words(searchable)
    named_stacks = [(len(name), entry["id"])
                    for entry in catalog if entry["kind"] == "stack"
                    for name in (words(entry["id"]), words(entry["title"]))
                    if name and name <= terms]
    specificity = max((size for size, _ in named_stacks), default=0)
    version_targets = {name for size, name in named_stacks if size == specificity}
    version_target = next(iter(version_targets)) if len(version_targets) == 1 else None
    results = []'''
assert before.count(needle)==1
after=before.replace(needle,replacement,1)
after=after.replace('if args.version and entry["kind"] == "stack":','if args.version and entry["kind"] == "stack" and entry["id"] == version_target:',1)
old='''            if entry["id"] == "react-native":
                version = ".".join(args.version.split(".")[:2])
                item["sources"] = [url.replace("/docs/", "/docs/" + version + "/") for url in entry["sources"]]
            item["version_action"] = "Read these sources for the project's installed version before using an API."'''
new='''            item["version_action"] = "Read these sources for the project's installed version before using an API."
            if entry["id"] == "react-native":
                item["sources"] = ["https://reactnative.dev/versions"]
                item["version_action"] = ("Open " + args.version +
                    " from the official version index, then its Accessibility guide. "
                    "Use the published links for current and archived releases.")'''
assert old in after;after=after.replace(old,new,1)
old='''    print(json.dumps({"query": query, "unmatched_terms": sorted(terms - matched),
                      "results": selected}, ensure_ascii=False, indent=2))'''
new='''    result = {"query": query, "unmatched_terms": sorted(terms - matched), "results": selected}
    if args.version:
        result["requested_version"] = {"value": args.version, "stack": version_target}
        if version_target is None:
            result["version_action"] = "Name one stack in the query to apply its installed version."
    print(json.dumps(result, ensure_ascii=False, indent=2))'''
assert old in after;after=after.replace(old,new,1)
after=after.replace('query.add_argument("--version")','query.add_argument("--version", help="Installed version of the stack explicitly named in the query.")',1)
p=E/'after'/rel;p.parent.mkdir(parents=True,exist_ok=True);p.write_text(after)
context=E/'after/skills/productive-ui/data/design-catalog.json';context.parent.mkdir(parents=True,exist_ok=True)
shutil.copy2(R/'skills/productive-ui/data/design-catalog.json',context)
(D/'source.patch').write_text(''.join(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+str(rel),tofile='b/'+str(rel))))
(E/'source-record.json').write_text(json.dumps({'source':str(rel),'before':str((E/'before'/rel).relative_to(R)),'after':str((E/'after'/rel).relative_to(R)),'unchangedRuntimeContext':str(context.relative_to(R)),'shippingChanged':False},indent=2)+'\n')
print('SKILL114_STAGED',str(p),flush=True)
