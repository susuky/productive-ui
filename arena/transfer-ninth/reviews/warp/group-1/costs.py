from pathlib import Path
import json
def rows(d):
 lines=[json.loads(x) for x in (d/'actions.ndjson').read_text().splitlines()]
 groups={};name='opened'
 for act in lines:
  t=act[1]
  if t.startswith("W"):name=t
  costs=groups.setdefault(name,[0,0,0,0,0,0,0])
  if t=='keyboardTarget':costs[0]+=act[4]
  if t in ['key','type','tap','swipe','choose','download']:costs[['key','type','tap','swipe','choose','download'].index(t)+1]+=1
 return groups
stats={}
for a in ['Z35','Z19','Z11','Z23']:
 for d in sorted(Path('core',a).glob('*x*')):
  g=rows(d)
  if a=='Z19' and d.name=='320x480':
   corrected=rows(Path('corrections/center',a,d.name))
   for k,v in corrected.items():
    if k.startswith("W") and k!='W01':g[k]=v
  val=[sum(s[i] for s in g.values()) for i in range(7)]
  stats[str(d)]={'total':val,'phases':g}
  print(d,val,'W05',g.get('W05'),'W12',g.get('W12'))
for d in [Path('core/Z19/320x480'),*Path('corrections').glob('*/Z19/320x480')]:
 g=rows(d)
 stats['separate '+str(d)]={'total':[sum(s[i] for s in g.values()) for i in range(7)],'phases':g}
Path("actions.json").write_text(json.dumps({'columns':['Tab 用於導航','明確按鍵','輸入欄次數','點按','滑動','選檔','下載'],'note':'表列照規定執行的實際測試成本。包含額外下載以讀回。Z19 小尺寸 W02–10 依未移位流程，原始首趟、左緣及恢復另列。','measured':stats},ensure_ascii=False,indent=2)+'\n')

