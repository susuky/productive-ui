from pathlib import Path
import csv, json
original=json.loads(Path('input/product/show.json').read_text())
for p in ['320','390','1440']:
    name=Path('output',f'live-export-{p}')
    show=json.loads(name.with_suffix('.json').read_text())
    with name.with_suffix('.csv').open(encoding='utf-8-sig',newline='') as f:
        rows=list(csv.DictReader(f))
    assert rows==show['cues']
    assert show['cues'][18]==original['cues'][17]
    assert show['cues'][-1]==original['cues'][-1]
    assert show['cues'][17]['action']=='Stop river, "here".\nNo repeat.'
    assert show['history'][-1]['id']=='C-019' and show['history'][-1]['index']==18
    print('PASS',p,len(rows),'full parsed CSV rows match reopened JSON, move and edit, history, accented and CJK, unaffected neighbor')
