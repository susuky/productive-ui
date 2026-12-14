from pathlib import Path
from datetime import datetime,timezone
import json
def read(f): return json.loads(Path(f).read_text())
observations=[json.loads(x) for x in open('observations.jsonl')]
bylabel={x['label']:x for x in observations}
def brief(labels): return [{k:bylabel[l].get(k) for k in ['label','file','width','height','focus','selection']} for l in labels]
native=read("native-readback.json")
saved=[x for x in native if Path(x['name']).read_text().startswith('<?xml')]
out={'verdict':'兩項未通過','target':'005b94ad05a31d491f6941c19df33a5647913b56 / SVG v27','recorded':datetime.now(timezone.utc).isoformat(),'sizes':[[1440,900],[390,640],[320,480]],'svg':{'scope':'正式 HTTPS，Xvfb 內 Chromium 1255，有頭模式、Playwright 觸控與鍵鼠，原生系統檔案選擇器','url':'https://susuky.github.io/productive-ui/arena/candidates/fifth-f03-corrected/index.html','findings':['Select 模式下手機雙點普通字或 tspan 沒有進入文字編輯。Text 工具可以選字及輸入。'],'controls':brief(['mobile-tapTrace','mobile-tapCommitted','mobile-T','mobile-T-IME','mobile-run-Select-dbl','mobile-run-T-dbl','tiny-plain-Select-dbl','tiny-plain-T-dbl','tiny-run-Select-dbl','tiny-run-T-dbl','27-dbl-selected','28-run-ime']),'fileTransitions':brief(['08-B','09-escape','11-as','12-undo','13-redo','14-document','15-document','mobile-focus','mobile-undoA','mobile-redoB','mobile-cancelled','tiny-focus','tiny-undoA','tiny-redoB','tiny-cancelled','restore-focus','restore-B-saved','restore-undo','restore-A-saved','restore-redo','restore-resaveB','restore-keysave']),'palettes':{f:read(f) for f in ['lake.json','own-palette.json','mobile-lake.json','tiny-lake.json','reordered.json']},'writtenSVG':[x['name'] for x in saved],'parsed':len([x for x in saved if x.get('xmlRoot')=='{http://www.w3.org/2000/svg}svg']),'rendered':len([x for x in saved if x.get('render') and Path(x['render']).is_file()]),'readback':'native-readback.json','freshContextOutputs':[x for x in saved if x['name'].startswith('fresh-')],'events':'touch.jsonl','modes':'tools.jsonl','observations':'observations.jsonl','actions':'steps.jsonl','firstFailures':'errors.jsonl'},'arena':{},'cli':[],'replay':['bash replay-svg.sh','bash replay-arena.sh','bash cli.sh','/usr/bin/python3 readback.py']}
for source in ['local','live']:
 grid=read('grid-'+source+'.json')
 old=read('legacy-'+source+'.json')
 ui=read('travel-'+source+'.json')
 out['arena'][source]={'modified':grid['modified'],'sixthRuns':len(grid['runs']),'decodedFullSize':len([r for r in grid['assets'] if r['ok']]),'legacyRuns':len(old['oldRuns']),'staticCases':{task:len(table['runs']) for task,table in grid['tables'].items()},'directEntries':len(old['direct']),'anonymousPairs':[{'width':t['w'],'count':len(t['visits'])} for t in ui['trips']],'gridErrors':grid['failures'],'legacyErrors':old['failures'],'pairOrCommandErrors':ui['issues'],'finding':'從 Run 更換題目再回 Results 保留錯誤題目，同一網址重整回到預設 queue。','returnAndReload':read('checked-'+source+'.json')}
for t in ['heat-sheet','label-sheet','graph-notes']:
 d=Path('cli/.artifacts/arena/isolated-'+t)
 m=read(d/'run.json')
 out['cli'].append({k:m[k] for k in ['task','prompt','entry','model','modelSettings','tools','status','notes']}|{'entryPresent':(d/'candidate'/m['entry']).is_file(),'evaluation':Path('cli/'+t+'-eval.log').read_text().strip()})
Path('results.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(out['svg']['writtenSVG'],out['svg']['parsed'],out['svg']['rendered'])
print([(x['name'],x['texts'],x['pixels'],x['rectangles'][0]['height'],x['rectangleRGB']) for x in out['svg']['freshContextOutputs']])
print([(x['entry'],x['entryPresent']) for x in out['cli']])
