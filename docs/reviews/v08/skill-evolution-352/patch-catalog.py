from pathlib import Path
import json
root=Path(__file__).resolve().parent
after=root/'after'
target=after/'scripts/design-catalog.py'
s=target.read_text()
s=s.replace('def search(args):', '''def stack_names(entry):
    return [entry["id"], entry["title"], *entry.get("aliases", [])]


def stack_constraints(query, explicit, catalog):
    """Bind names as phrases; longer names own overlapping words (React Native / React)."""
    stacks = [entry for entry in catalog if entry["kind"] == "stack"]
    tokenize = lambda value: re.findall(r"[^\\W_]+", value.casefold())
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


def search(args):''')
start=s.index('    named_stacks = ')
end=s.index('    results = []',start)
s=s[:start]+'''    explicit_stack = getattr(args, "stack", None)
    if explicit_stack and args.kind not in (None, "stack"):
        raise ValueError("--stack applies to stack results; use --kind stack or omit --kind.")
    constraint = stack_constraints(query, explicit_stack, catalog) if args.kind in (None, "stack") else {"ids": [], "source": None, "matched_names": []}
    bound_stacks = set(constraint["ids"])
    version_target = next(iter(bound_stacks)) if len(bound_stacks) == 1 else None
'''+s[end:]
s=s.replace('''    for entry in catalog:
        if args.kind''','''    for entry in catalog:
        if bound_stacks and (entry["kind"] != "stack" or entry["id"] not in bound_stacks):
            continue
        if args.kind''')
s=s.replace('''        keywords = words(" ".join([*entry.get("keywords", []), entry.get("density", "")]))''','''        keywords = words(" ".join([*entry.get("keywords", []), entry.get("density", ""),
                                   *(entry.get("aliases", []) if bound_stacks else [])]))''')
s=s.replace('''        if terms and not found:
            continue
        # Intended use''','''        if terms and not found and not bound_stacks:
            continue
        # Intended use''')
s=s.replace('''    if terms and results:
        results =''','''    if terms and results and not bound_stacks:
        results =''')
s=s.replace('''    result = {"query": query, "unmatched_terms": sorted(terms - matched), "results": selected}''','''    result = {"query": query, "unmatched_terms": sorted(terms - matched), "results": selected}
    if bound_stacks:
        result["stack_constraint"] = constraint''')
s=s.replace('''    query.add_argument("--version", help="Installed version of the stack explicitly named in the query.")''','''    query.add_argument("--stack", help="Bind results to one supported stack ID or exact platform alias.")
    query.add_argument("--version", help="Installed version of the stack explicitly named in the query or --stack.")''')
target.write_text(s)
index=after/'data/design-catalog.json'
data=json.loads(index.read_text())
aliases={
    'web':['HTML CSS','HTML/CSS'],
    'react':['React.js','ReactJS'],
    'nextjs':['Next JS'],
    'vue':['Vue.js','VueJS'],
    'svelte':['SvelteJS'],
    'swiftui':['Swift UI'],
    'uikit':['UI Kit'],
    'react-native':['ReactNative'],
    'javafx':['OpenJFX','Java FX'],
    'wpf':['Windows Presentation Foundation'],
    'winui':['WinUI 3','Win UI','Windows App SDK'],
    'avalonia':['Avalonia UI']
}
for entry in data['entries']:
    if entry['id'] in aliases and entry['kind']=='stack': entry['aliases']=aliases[entry['id']]
index.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Explicit stack binding and phrase aliases applied.')
