from pathlib import Path
import json,collections
runs={
'run-xg4U8C':('01','hist','初次原始滑鼠座標未等候選單關閉，歷史後清空選取，重新選物件再按方向鍵'),
'run-mVvw7Y':('02','hist,type','三尺寸工具列、逐字輸入'),
'run-mlNSiX':('02','insert,paste','整段輸入、分次系統剪貼簿'),
'run-sT7gAv':('03','ime','新文字 Undo/Redo 焦點回到 BODY，改核對 SVG 字串'),
'run-EfZaY8':('04','ime,docs','IME 通過。桌面取消後原選單未關閉，重按反而關閉'),
'run-t3oxmW':('05','props,transfer,spin,docs','檔案選單改看可見狀態。首次觀察旋轉 Redo 空長度與數字步進'),
'run-dbdYr0':('06','palette,multi,shift','刪除需再次確認。多選觸控通過，Shift 觸控失敗後選取框擋住路徑'),
'run-cGNjdg':('07','skiff,beacon,wave','桌面 raw 點擊被選單攔截。局部文字座標未含外層位移'),
'run-kESyjB':('08','palette,layers,rotation,shift','加入刪除確認與圖層 prompt，自帶 Shift 的 CDP touch'),
'run-INh1La':('10','draw,skiff,beacon,wave','改用實際選擇工具與根座標。Ctrl+G 未觸發群組'),
'run-VWgXFL':('12','palDelete,touchshift,step','最短色盤復原、Shift + 觸控及上下鍵對照'),
'run-XW5DLO':('13','draw,props','按畫面群組工具，追蹤 Redo 的第一筆錯誤'),
'run-2FcrjV':('14','shift','各尺寸以 Shift 與滑鼠點擊'),
'run-fTDwz5':('15','angle,included','最短旋轉對照及實際群組、文字、路徑上色')
}
main={'hist':'mVvw7Y','type':'mVvw7Y','insert':'mlNSiX','paste':'mlNSiX','ime':'EfZaY8','docs':'t3oxmW','transfer':'t3oxmW','spin':'t3oxmW','props':'XW5DLO','draw':'XW5DLO','layers':'kESyjB','multi':'dbdYr0','palette':'kESyjB','shift':'2FcrjV','touchshift':'VWgXFL','skiff':'INh1La','beacon':'INh1La','wave':'INh1La','included':'fTDwz5'}
for d in Path('.').glob('run-*/site.txt'):
 runs[d.parent.name]=('16','angle,touchshift,step',d.read_text())
def result(d):
 j=json.loads((d/'summary.json').read_text())
 events=[json.loads(x) for x in (d/'events.jsonl').read_text().splitlines()]
 downs=[a['data'] for a in events if a['event']=='native-download']
 return dict(directory=str(d),passed=j['tally']['passed'],total=j['tally']['total'],errors=j['errors'],issues=j['tally']['issues'],svgDownloads=len(downs),paletteDownloads=sum(t['event']=='palette-file' for t in events),downloadsReadable=sum(t['parsed']['unique'] and all(t['parsed']['render']) for t in downs),stops=sum(t['event']=='stop' for t in events))
def summary(items):
 return {**{k:sum(i[k] for i in items) for k in ['passed','total','svgDownloads','paletteDownloads','downloadsReadable','stops']},'errors':dict(collections.Counter(e['kind'] for i in items for e in i['errors']))}
attempts=[]; report={};chosen=[];allchecks=[]
for run,(num,what,why) in runs.items():
 out=[]
 for d in sorted(Path(run).glob('*-*')):
  if not d.is_dir() or not (d/'summary.json').exists():continue
  r=result(d);out.append(r);label=d.name.split('-',1)[1]
  if run=='run-'+main.get(label,''):report.setdefault(label,[]).append(r);chosen.append(r)
 if num!='16':allchecks+=out
 attempts.append(dict(run=run,script='check-'+num+'.cjs',cases=what,comment=why,totals=summary(out),scopes=out))
assert len(chosen)==3*len(main)
data=dict(verdict='FAIL',frozenAt='2026-12-13T23:06:01.440832+00:00',product='reviewed-v13/site/index.html',viewport=[[1440,900],[390,640],[320,480]],matrix=summary(chosen),groups={k:summary(v) for k,v in report.items()},matrixScopes=chosen,allPreliminaryRuns=summary(allchecks),attempts=attempts,driverNotes=['discover-01/log 保留首次探索互動，含選取及選擇器錯誤','09 與 11 送出命令時 INVALID_ARGUMENT，沒有建立腳本或執行瀏覽器，改拆分成 10、13、14。','每個 run-* 的 results.json、各尺寸的 events.jsonl、summary.json、原生下載與 PNG 保留。'])
print('MATRIX',data['matrix'],'RAW',data['allPreliminaryRuns'])
for case,v in data['groups'].items():print(case,v['passed'],v['total'],v['svgDownloads'],v['paletteDownloads'],v['errors'])
for v in attempts:print(v['run'],v['totals'])
if __name__=='__main__':
 import sys
 if '--save' in sys.argv:
  with open('results.json','x') as f:json.dump(data,f,ensure_ascii=False,indent=2)
