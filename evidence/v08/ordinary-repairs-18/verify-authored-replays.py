#!/usr/bin/env python3
"""Verify the actual browser downloads from the requested authored-record replays."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parent / 'downloads'
def read(name):
    return json.loads((root / name).read_text())
def by_id(records):
    return sorted(records, key=lambda record: record['id'])

a = read('A8-continuation-aftertaste.json')
ar = read('A-roundtrip-pre-promotion-reexport.json')
assert by_id(a['notes']) == by_id(ar['notes']), 'Coffee note values differ after UI reimport'
assert len(a['notes']) == 7
own_a = next(note for note in a['notes'] if note.get('bean', '').startswith('哥倫比亞薇拉高山小農'))
assert '續記：週末以相同研磨再沖一次' in json.dumps(own_a, ensure_ascii=False)

p = read('P3-authored-course-and-enrolments.json')
pr = read('P3-roundtrip-reexport.json')
assert by_id(p['classes']) == by_id(pr['classes']), 'Pottery course or enrolment values differ after UI reimport'
own_p = next(course for course in p['classes'] if course['title'].startswith('冬日手捏陶：'))
assert len(own_p['people']) == 3
assert '續記：已確認兩位正取學員與一位候補。' in own_p['note']
with (root / 'P3-authored-course.csv').open(encoding='utf-8-sig', newline='') as stream:
    rows = list(csv.reader(stream))
for person in own_p['people']:
    assert any(person['name'] in row and person['phone'] in row for row in rows), 'CSV lost an authored enrolment'

g = read('G2-authored-loan-backup.json')
gr = read('G2-roundtrip-reexport.json')
assert {k: v for k, v in g.items() if k != 'exportedAt'} == {k: v for k, v in gr.items() if k != 'exportedAt'}, 'Equipment backup values differ after UI reimport'
assert '2026-12-11' in json.dumps(g)
assert '續記：朋友已確認延到十二月十一日晚上歸還' in json.dumps(g, ensure_ascii=False)

print(json.dumps({
    'status': 'passed',
    'coffeeNotes': len(a['notes']),
    'coffeeOwnId': own_a['id'],
    'potteryCourses': len(p['classes']),
    'potteryEnrolments': sum(len(course['people']) for course in p['classes']),
    'potteryOwnCourseId': own_p['id'],
    'potteryOwnEnrolments': len(own_p['people']),
    'potteryCsvRows': len(rows),
    'potteryCsvHeader': rows[0],
    'equipmentBackupKeys': list(g),
    'comparisons': 'Decoded record values; export timestamps excluded. No content hashes or fingerprints.'
}, ensure_ascii=False, indent=2))
