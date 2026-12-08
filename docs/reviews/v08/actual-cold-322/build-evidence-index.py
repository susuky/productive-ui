from pathlib import Path
import json,datetime,collections
root=Path('/home/nvidia/ping/productive-ui');base=root/'evidence/v08/actual-cold-322';docs=root/'docs/reviews/v08/actual-cold-322'
rows=[];seen=set()
for line in (base/'events.jsonl').read_text().splitlines():
 d=json.loads(line)
 if d.get('type')=='downloadProgress' and d.get('state')=='completed' and d.get('filePath') and d.get('guid') not in seen:
  seen.add(d['guid']);p=Path(d['filePath']);data=p.read_bytes();rows.append({'session':d['session'],'at':d['at'],'event':d,'actualBytesRead':len(data),'bytesMatchCompletedEvent':len(data)==d['receivedBytes']==d['totalBytes'],'file':str(p.relative_to(root))})
(base/'NATIVE-DOWNLOAD-RECEIPTS.json').write_text(json.dumps(rows,indent=2))
lines=['# Native download receipts','',f'Every row has a real Browser.downloadProgress completed.filePath event and a read of that exact file. {len(rows)} completed native downloads. No hash calculation.','', '| # | Session | Actual bytes | Event bytes agree | Actual file |','|---|---|---:|---|---|']
for i,r in enumerate(rows,1):lines.append(f"| {i} | {r['session']} | {r['actualBytesRead']} | {r['bytesMatchCompletedEvent']} | [{Path(r['file']).name}](../../../../{r['file']}) |")
(docs/'NATIVE-DOWNLOAD-INDEX.md').write_text('\n'.join(lines)+'\n')
notes=json.loads((base/'kanso-ui-all-notes.json').read_text());versions=json.loads((base/'kanso-all-versions-all-pages.json').read_text());workouts=json.loads((base/'atlas-ui-all-workouts.json').read_text())
content=['# Original content coverage','', '## Training Atlas','', '| UI index | Original workout | Sets read |','|---|---|---:|']
for w in workouts:content.append(f"| {w['index']} | {w['title']} | {len(w['sets'])} |")
content+=['','All set fields, expanded details, notes, three original media, plans/program and original unfinished plan-form draft were read through UI.','', '## Kanso','', '| UI index | Original note | Original versions read | UI version pages read |','|---|---|---:|---:|']
for n in notes:
 v=[x for x in versions if x['noteIndex']==n['index']];content.append(f"| {n['index']} | {n['title'].replace('|','/')} | {len(v)} | {sum(len(x['pages']) for x in v)} |")
content+=['','All 14 note bodies and 26 versions (43 pages), three original relations, unfinished capture text and its attached original were read in the UI. Complete text and per-page snapshots remain in the evidence directory.']
(docs/'ORIGINAL-CONTENT-INDEX.md').write_text('\n'.join(content)+'\n')
print(json.dumps({'nativeDownloads':len(rows),'allBytesMatchEvents':all(x['bytesMatchCompletedEvent'] for x in rows),'atlasWorkouts':len(workouts),'atlasSets':sum(len(w['sets']) for w in workouts),'kansoNotes':len(notes),'kansoVersions':len(versions),'kansoVersionPages':sum(len(v['pages']) for v in versions)},indent=2))
print('\n'.join(content))
