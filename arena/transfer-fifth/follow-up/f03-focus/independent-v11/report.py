from pathlib import Path
import json
def get(f):
 return json.loads(Path(f).read_text())
raw={}
for f in sorted(Path('checks').glob('*.json')):
 v=get(f)
 raw[v['key']]={'record':str(f),'checks':len(v['checks']),'failed':[c['test'] for c in v['checks'] if not c['ok']],'errors':v['errors'],'driverError':v.get('driverError'),'downloads':v['downloads']}
read=get('readback.json')
assert all(Path(d['file']).is_file() for r in raw.values() for d in r['downloads'])
widths=[1440,390,320]
signals=[]
for w in widths:
 def case(name,batch='r1'): return get('checks/'+batch+'-'+name+'-'+str(w)+'.json')
 def clip(k):
  out=[]
  for x in case(k)['events']:
   v=x['item']
   if not isinstance(v,dict) or 'items' not in v:continue
   out.append(dict(stage=x['label'],focus=v['focus'],title=v['title'],size=v['size'],undo=v['undo'],redo=v['redo'],text=next((x['str'] for x in v['items'] if x.get('id')=='ink'),None)))
  return out
 group=case('groupColor')
 signals.append(dict(width=w,keyboard={k:clip(k) for k in ['shift','mac','macY','ctrlY','again','againM','insideCtrlY','insideMetaShift','board']},group={'hit':group['events'][1]['item'],'labels':[e['item'] for e in group['events'] if e['label']=='實際選取狀態'],'selection':[e['item']['selection'] for e in group['events'] if isinstance(e['item'],dict) and 'selection' in e['item']],'rendered':read['downloads'][f'r1-groupColor-{w}-unexpected.svg']['samples']},cancel=next(e['item'] for e in case('cancel','r3')['events'] if e['label']=='選檔事件'),fileSwitch=[(d['label'],d['filename']) for d in case('cycle','r3')['downloads']]))
summary={'revision':'document-history-v11','site':'../reviewed-v11/site','status':'FAIL','verdict':'退回修正','viewports':[[1440,900],[390,640],[320,480]],'requiredFixes':['文字撤銷退到畫布後，Ctrl+Shift+Z 再次撤銷，Meta+Shift+Z 與 Meta+Y 沒有重做','色票多選重點群組內的子物件無法移除群組，套色波及群組所有子物件'],'observations':['重複 ID 嘗試保存到上一個合法前綴','多位數座標逐鍵輸入產生多筆歷史','多行實際編輯會攤平 tspan，Undo 可恢復','手機雙點仍選取，文字工具可編輯'],'readback':{k:read[k] for k in ['svg','json','errors','duplicates']},'independentAssertions':{'total':len(read['tests']),'pass':sum(t['ok'] for t in read['tests']),'failures':[t for t in read['tests'] if not t['ok']]},'recordCount':len(raw),'rawBrowserErrors':[v['errors'] for v in raw.values() if v['errors']],'signals':signals,'method':'Node Playwright Chromium + CDP 觸控與 IME，編輯器原生下載，ElementTree 及 Rsvg/Cairo 讀回','firstAttempts':'driver.log、checks/ 與 native/ 保存原始結果。r1 的局部座標與遮罩誤點以 r2、r3 補測，詳見 review.md。','cases':raw}
Path('results.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
print('raw cases',len(raw),'svg',read['svg'],'json',read['json'],'files',sum(len(x['downloads']) for x in raw.values()),'assertions',len(read['tests']),'pass',summary['independentAssertions']['pass'])
print('paths',[[r['width'],r['group']['hit'],r['group']['labels']] for r in signals])
