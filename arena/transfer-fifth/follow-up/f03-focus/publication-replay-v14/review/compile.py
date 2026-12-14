from pathlib import Path
import sys,json
R=Path(sys.argv[1]) if len(sys.argv)>1 else Path('.')
source={'first':'IME newText','phaseA':'document arrowList explicit relative','phaseB':'identity toolbar unitsPaste unitsInsert','phaseC':'unitsType spin','phaseD':'multi shift order','phaseE':'tspanMulti tspanShift','phaseF':'layers','phaseG':'geometry','phaseH':'blank allReadback'}
reports=[]
def load(f):
 return json.loads(f.read_text())
def summary(d):
 t=load(d)
 return {'width':t['size'][0],'case':t['name'],'record':str(d),'checks':len(t['checks']),'failures':[x for x in t['checks'] if not x['ok']],'errors':t['errors'],'interruption':t.get('exception','').split('\n')[0],'downloads':t['downloads'],'screens':t['screens']}
for w in [1440,390,320]:
 for folder,names in source.items():
  for n in names.split():reports.append(summary(R/folder/str(w)/n/'record.json'))
menu=[summary(f) for n in ['phaseH','phaseI'] for f in sorted((R/n).glob('*/[mf]*/record.json'))]
renders=load(R/'renders.json')
bad=[x for x in renders if x.get('error') or x.get('duplicates') or x.get('bad') or x.get('unit',{}).get('ok') is False or not x.get('nonempty') and not Path(x['file']).stem.startswith('blank')]
stats={}
for w in [1440,390,320]:
 a=[t for t in reports if t['width']==w]
 stats[str(w)]={'cases':len(a),'checks':sum(t['checks'] for t in a),'failed_checks':sum(len(t['failures']) for t in a),'browser_errors':sum(len(t['errors']) for t in a),'interruptions':sum(bool(t['interruption']) for t in a),'svg':sum(1 for t in a for x in t['downloads'] if x['file'].endswith('.svg')),'palette_json':sum(1 for t in a for x in t['downloads'] if x['file'].endswith('.json'))}
print('primary',stats)
count={k:sum(v[k] for v in stats.values()) for k in next(iter(stats.values()))}
print(count,'observed additional',[(m['case'],m['width'],len(m['failures']),m['interruption'][:30]) for m in menu])
out={'verdict':'FAIL' if any(count[k] for k in ['failed_checks','browser_errors','interruptions']) or bad else 'PASS','target':'reviewed-v14/site/index.html','locale':'en-US','DPR':1,'touch':[390,320],'total':count,'by_width':stats,'primary':reports,'additional_menu_checks':menu,'additional_menu_note':'桌面連續開檔期間，選單尚顯示時再點主按鈕會將它收起。以當下可見選項直接連續操作亦有一次選檔等待逾時。未能單憑驅動確定產品根因。一般文件案例完整。','renders':{'index':str(R/'renders.json'),'includes_early_runs':True,'count':len(renders),'abnormal':bad},'evidence':[x for x in renders if x['file'].endswith(('/colored.svg','/redone.svg','/continued.svg')) and 'regionSolidPixels' in x],'prior_attempts':[str(f) for f in sorted(R.glob('*/*/*/record.json')) if str(f) not in [s['record'] for s in reports+menu]],'details':'各案例 record.json 包含已執行操作、逐步狀態、預期與實值。完整原生檔及其獨立渲染在 renders.json 索引。'}
R.joinpath('results.json').write_text(json.dumps(out,indent=2,ensure_ascii=False))
print('rendered',len(renders),'failed',len(bad),'total',out['verdict'])

