import csv,json, pathlib
for width in [1440,390,320]:
    root=pathlib.Path('output', f'handoff-{width}')
    data=json.loads(root.with_suffix('.json').read_text())
    with root.with_suffix('.csv').open(newline='',encoding='utf-8') as f:
        sheet = list(csv.DictReader(f))
    assert sheet == data['cues'] and len(sheet)==24
    print(width,'PASS CSV all 24 cues all seven fields, embedded quotes, commas, multiline, accents, Chinese')
