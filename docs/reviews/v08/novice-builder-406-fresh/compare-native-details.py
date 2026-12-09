import json, zipfile, pathlib, sys
root = pathlib.Path(sys.argv[1])
def read(name):
    with zipfile.ZipFile(root / 'natives' / (name + '.zip')) as z:
        return json.loads(z.read('workspace.json'))
final = read('final-complete-workspace')
report = {'aliases': {}}
for label in ['original-complete-input', 'complete-continuation-input', 'receiver1-complete-after-new-work']:
    before = read(label)
    available = list(enumerate(final['aliases']))
    matched, missing = [], []
    for record in before['aliases']:
        match = next(((i, x) for i, x in available if x == record), None)
        if match is None:
            missing.append(record)
        else:
            matched.append(match[0])
            available.remove(match)
    report['aliases'][label] = {
        'before': len(before['aliases']), 'after': len(final['aliases']),
        'allOriginalRecordsRetainedExactly': not missing,
        'originalRelativeOrderPreserved': matched == sorted(matched),
        'missingRecords': missing, 'addedRecords': [x for i, x in available]
    }
before = read('complete-continuation-input')
note_id = '248070a7-c870-4b91-ae22-f84eb4868485'
a = next(n for n in before['notes'] if n['id'] == note_id)
b = next(n for n in final['notes'] if n['id'] == note_id)
def blocks(content):
    found = {}
    def walk(value):
        if isinstance(value, dict):
            if 'id' in value and 'type' in value and 'content' in value:
                found[value['id']] = value
            for x in value.values():
                walk(x)
        elif isinstance(value, list):
            for x in value: walk(x)
    walk(content)
    return found
ab, bb = blocks(a['content']), blocks(b['content'])
changed = []
for key, value in ab.items():
    if key in bb and value != bb[key]:
        changed.append({'id': key, 'fields': [f for f in set(value) | set(bb[key]) if value.get(f) != bb[key].get(f)], 'before': value, 'after': bb[key]})
report['mainNoteBlocks'] = {
    'note_id': note_id, 'originalBlocks': len(ab), 'finalBlocks': len(bb),
    'missing': [k for k in ab if k not in bb],
    'identicalOriginalBlocks': sum(k in bb and value == bb[k] for k, value in ab.items()),
    'changed': changed, 'added': [v for k, v in bb.items() if k not in ab]
}
report['finalAddedNotes'] = [n for n in final['notes'] if n['id'] not in {x['id'] for x in before['notes']}]
(root / 'native-content-details.json').write_text(json.dumps(report, ensure_ascii=False, indent=2))
print(json.dumps({
    'aliases': {k: {f:v for f,v in x.items() if f != 'addedRecords'} for k,x in report['aliases'].items()},
    'mainNoteBlocks': {k:v for k,v in report['mainNoteBlocks'].items() if k not in ('changed', 'added')},
    'changedBlockFields': [{'id': x['id'], 'fields': x['fields']} for x in changed],
    'addedBlockCount': len(report['mainNoteBlocks']['added']),
    'addedNotes': [{'id': n['id'], 'title': n['title']} for n in report['finalAddedNotes']]
}, ensure_ascii=False))
