from pathlib import Path
import json,sqlite3,shutil
root=Path('/home/nvidia/ping/productive-ui')
ad=root/'docs/cases/products/atlas/v08/iteration-19'
kd=root/'docs/cases/products/kanso/v08/iteration-18'
af=ad/'fixture-data';kf=kd/'fixture-data';af.mkdir(exist_ok=True);kf.mkdir(exist_ok=True)
c=sqlite3.connect('file:/tmp/daily-and-mature-cold-18-m3868q2_/atlas.sqlite?mode=ro',uri=True)
sid='f177e5e7-1109-4d6e-86e5-80b425f66584'
session=json.loads(c.execute('select data from data_sessions where id=?',(sid,)).fetchone()[0])
sets=[]
for raw,exercise in c.execute('select s.data,e.data from data_sets s join data_exercises e on e.id=s.exercise_id and e.user_id=s.user_id where s.session_id=? and s.deleted_at is null',(sid,)):
 s=json.loads(raw);ex=json.loads(exercise)
 sets.append({'exercise':ex.get('name'),'set':s['position']+1,'weightKg':s['weight'],'reps':s['reps'],'status':s['status'],'rpe':s.get('effort')})
sets.sort(key=lambda x:(str(x['exercise']),x['set']))
(af/'authored-session.json').write_text(json.dumps({'session':session,'sets':sets},ensure_ascii=False,indent=2)+'\n')
(af/'training-note.txt').write_text(session['note']+'\n')
k=sqlite3.connect('file:/tmp/daily-and-mature-cold-18-m3868q2_/kanso/kanso.sqlite?mode=ro',uri=True)
title,raw=k.execute('select title,content from notes where id=?',('66e9452d-aa05-468e-9409-c5b340e13a65',)).fetchone()
blocks=json.loads(raw)['blocks'];prose='\n\n'.join(''.join(x.get('text','') for x in b.get('content',[])) for b in blocks)
(kf/'long-note.txt').write_text(prose+'\n')
(kf/'titles.json').write_text(json.dumps({'note':title,'board':'北天觀測：器材交接與影像流程白板'},ensure_ascii=False,indent=2)+'\n')
shutil.copy2(root/'evidence/v08/daily-and-mature-cold-18/kanso-observatory-board.excalidraw',kf/'observatory-board.excalidraw')
camera=json.loads(next(iter(json.loads((root/'evidence/v08/kanso-iteration-18/before-camera-desktop.json').read_text()).values())))
(kf/'observatory-camera.json').write_text(json.dumps(camera,indent=2)+'\n')
atlas_text="""
## Initialize the authored session in the new account

The data files in [fixture-data](fixture-data/) contain fictional content only; they carry no login state.

After the fresh-fixture tool creates the new account, open its active session for the date in fixture-data/authored-session.json. Use the existing session controls to enter the supplied name and the complete training-note.txt. Apply the values and recorded/planned states from authored-session.json through the set inputs and Record buttons. The exercise names identify the rows; use the newly created account's IDs.

The initial exercise values are:

| Exercise | Set | kg | Reps | RPE | State |
| --- | ---: | ---: | ---: | ---: | --- |
| 槓鈴臥推 | 1 | 65 | 8 | 7 | Recorded |
| 槓鈴臥推 | 2 | 65 | 8 | 7 | Recorded |
| 槓鈴臥推 | 3 | 67.5 | 8 | 8 | Recorded |
| 槓鈴臥推 | 4 | 67.5 | 6 | 9 | Recorded |
| 坐姿划船 | 1 | 47.5 | 10 | blank | Recorded |
| 坐姿划船 | 2–4 | 45 | 10 | blank | Planned |
| 啞鈴肩推 | 1–4 | 18 per hand | 10 | blank | Planned |

Use Save and wait for its completion feedback before navigating or reloading. The initial total is five recorded and seven planned sets. This initialization uses a newly generated account and browser storage; no previous reviewer profile is required.
"""
kanso_text="""
## Initialize the authored note and board in the new fixture

The files in [fixture-data](fixture-data/) contain fictional prose, titles, a native board file, and a camera value. They contain no account credentials or browser profile.

1. At 1440×900, create a new document through New note. Set its title from titles.json and paste the complete long-note.txt as paragraphs into the empty editor. The first paragraph appears twice in this supplied text; preserve the file as written.
2. Create a separate new whiteboard through Whiteboards → New whiteboard. Set its title from titles.json.
3. Drop the actual observatory-board.excalidraw file on the native canvas. With Playwright, use a DataTransfer containing a File made from the local file's exact bytes and dispatch a drop on the canvas. This invokes the normal native import handler.
4. Record the new board ID from its URL. For the supplied stored-camera starting condition, load observatory-camera.json and set localStorage key kanso-canvas-view-NEW_BOARD_ID to that JSON value in this new private context. Do this only for the newly created board. Reload the desktop board, then operate the viewport changes and navigation journey normally.
5. Create additional native shapes and text through the visible toolbar for the review's own authored journey. Download and reopen the resulting actual files.

This creates independent note/board IDs and storage from scratch. No prior reviewer account, cookies, IndexedDB, or browser profile is needed.
"""
(ad/'fixture-setup.md').write_text((ad/'fixture-setup.md').read_text()+atlas_text)
(kd/'fixture-setup.md').write_text((kd/'fixture-setup.md').read_text()+kanso_text)
shutil.copy2(root/'evidence/v08/atlas-iteration-19/worker-output.txt',root/'evidence/v08/kanso-iteration-18/worker-output.txt')
print('Neutral authored fixtures exported without identity or profile data.')
