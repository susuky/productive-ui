import collections
import json
import pathlib
import sys
import zipfile

source_path, target_path, output_path = map(pathlib.Path, sys.argv[1:4])
source_zip = zipfile.ZipFile(source_path)
target_zip = zipfile.ZipFile(target_path)
source = json.loads(source_zip.read('workspace.json'))
target = json.loads(target_zip.read('workspace.json'))
differences = []
counts = {'equal_leaves': 0, 'changed_leaves': 0, 'missing_fields': 0, 'added_fields': 0}


def compare(a, b, location):
    if type(a) is not type(b):
        differences.append({'path': location, 'kind': 'changed_type', 'source': a, 'target': b})
        counts['changed_leaves'] += 1
    elif isinstance(a, dict):
        for key in a:
            if key not in b:
                differences.append({'path': location + '.' + key, 'kind': 'missing', 'source': a[key]})
                counts['missing_fields'] += 1
            else:
                compare(a[key], b[key], location + '.' + key)
        for key in b.keys() - a.keys():
            differences.append({'path': location + '.' + key, 'kind': 'added', 'target': b[key]})
            counts['added_fields'] += 1
    elif isinstance(a, list):
        for i in range(min(len(a), len(b))):
            compare(a[i], b[i], location + '[' + str(i) + ']')
        for i in range(len(b), len(a)):
            differences.append({'path': location + '[' + str(i) + ']', 'kind': 'missing', 'source': a[i]})
            counts['missing_fields'] += 1
        for i in range(len(a), len(b)):
            differences.append({'path': location + '[' + str(i) + ']', 'kind': 'added', 'target': b[i]})
            counts['added_fields'] += 1
    elif a == b:
        counts['equal_leaves'] += 1
    else:
        differences.append({'path': location, 'kind': 'changed', 'source': a, 'target': b})
        counts['changed_leaves'] += 1


record_keys = {
    'workspaces': ('id',), 'notebooks': ('id',), 'notes': ('id',),
    'links': ('id',), 'aliases': ('note_id', 'title'), 'versions': ('id',),
    'attachments': ('id',), 'captureDrafts': ('key',)
}
collections_report = {}
for name, values in source.items():
    if name not in target:
        compare({name: values}, {}, 'workspace')
        continue
    if name in record_keys and isinstance(values, list):
        fields = record_keys[name]
        buckets = collections.defaultdict(list)
        for item in target[name]:
            buckets[tuple(item.get(f) for f in fields)].append(item)
        matched = 0
        missing = []
        before = len(differences)
        for item in values:
            key = tuple(item.get(f) for f in fields)
            location = name + '[' + ','.join(str(x) for x in key) + ']'
            if buckets[key]:
                compare(item, buckets[key].pop(0), location)
                matched += 1
            else:
                missing.append(key)
                differences.append({'path': location, 'kind': 'missing_record', 'source': item})
        added = [key for key, items in buckets.items() for item in items]
        collections_report[name] = {'source_records': len(values), 'target_records': len(target[name]), 'matched_original_records': matched, 'missing_original_keys': missing, 'added_keys': added, 'original_field_differences': len(differences) - before}
    else:
        compare(values, target[name], name)
for name in target.keys() - source.keys():
    differences.append({'path': name, 'kind': 'added', 'target': target[name]})

payload_comparisons = {'attachments': [], 'captureDrafts': []}
for original in source.get('attachments', []):
    current = next((x for x in target.get('attachments', []) if x['id'] == original['id']), None)
    a_path = 'attachments/' + original['path']
    b_path = 'attachments/' + current['path'] if current else None
    a_bytes = source_zip.read(a_path)
    b_bytes = target_zip.read(b_path) if b_path and b_path in target_zip.namelist() else None
    payload_comparisons['attachments'].append({'id': original['id'], 'name': original['name'], 'source_path': a_path, 'target_path': b_path, 'source_bytes': len(a_bytes), 'target_bytes': len(b_bytes) if b_bytes is not None else None, 'every_byte_equal': a_bytes == b_bytes})
for original in source.get('captureDrafts', []):
    current = next((x for x in target.get('captureDrafts', []) if x['key'] == original['key']), None)
    for index, item in enumerate(original.get('files', [])):
        other = current.get('files', [])[index] if current and index < len(current.get('files', [])) else None
        a_bytes = source_zip.read(item['path'])
        b_bytes = target_zip.read(other['path']) if other and other['path'] in target_zip.namelist() else None
        payload_comparisons['captureDrafts'].append({'key': original['key'], 'name': item['name'], 'source_path': item['path'], 'target_path': other['path'] if other else None, 'source_bytes': len(a_bytes), 'target_bytes': len(b_bytes) if b_bytes is not None else None, 'every_byte_equal': a_bytes == b_bytes})

source_members = [x for x in source_zip.namelist() if not x.endswith('/')]
target_members = set(target_zip.namelist())
member_comparisons = []
for name in source_members:
    if name not in target_members:
        member_comparisons.append({'path': name, 'present': False, 'source_bytes': len(source_zip.read(name))})
    else:
        a, b = source_zip.read(name), target_zip.read(name)
        member_comparisons.append({'path': name, 'present': True, 'all_bytes_equal': a == b, 'source_bytes': len(a), 'target_bytes': len(b)})

report = {
    'source': str(source_path), 'target': str(target_path),
    'method': 'Every original workspace field is recursively compared in full. Top-level records match their explicit native IDs; aliases match note_id and title with duplicate multiplicity retained. Every original archive member is read in full and directly compared byte for byte. No owner, URL, path, timestamp, or payload normalization has been applied.',
    'owner_remaps_applied': [], 'payload_comparisons': payload_comparisons, 'counts': counts, 'collections': collections_report,
    'all_original_field_differences': differences,
    'archive': {'original_members': len(source_members), 'target_members': len([x for x in target_members if not x.endswith('/')]), 'missing_original_members': [x['path'] for x in member_comparisons if not x['present']], 'changed_original_members': [x['path'] for x in member_comparisons if x.get('all_bytes_equal') is False], 'added_members': sorted(target_members - set(source_zip.namelist())), 'every_original_member': member_comparisons}
}
output_path.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'report': str(output_path), 'payload_comparisons': payload_comparisons, 'counts': counts, 'collections': collections_report, 'field_differences': [{'path': d['path'], 'kind': d['kind']} for d in differences], 'missing_members': report['archive']['missing_original_members'], 'changed_members': report['archive']['changed_original_members']}, ensure_ascii=False))
