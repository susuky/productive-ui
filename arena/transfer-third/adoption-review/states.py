"""Record original timestamps on this host and inspect logged state independently of filename conventions."""
from pathlib import Path
from datetime import datetime,timezone
from PIL import Image
import re,sys,json
o=Path(__file__).resolve().parent
def load(f):return json.loads(f.read_text())
def iso(ts):return datetime.fromtimestamp(ts,timezone.utc).isoformat()
for p in map(Path,sys.argv[1:]):
    name=p.parent.name+p.name[-1]
    rec=load(o/(name+'.json'))
    detail={}
    visual=[]; phone=[]; downloads=[(p/f).stat().st_mtime for f in rec['downloads']]
    for a,product in rec['products'].items():
        for dim,row in product['frames'].items():
            label=a+'-'+dim
            info=detail[label]={}
            active=p/row['active']
            initial=p/row['initial']
            if name=='room-ledger3':
                source=initial.with_name(label+'-empty-context.png')
                initialRoles=source.with_suffix('.txt').read_text()
                imported=initial.with_suffix('.txt').read_text()
                with Image.open(source) as img:assert img.size==tuple(map(int,dim.split('x')))
                info['opening']=str(source.relative_to(p))
                info['opening201']='2F 201' in initialRoles and 'radio "完成" [checked]' in initialRoles
                info['originalImport']='3F 交誼廳' in imported and 'radio "待檢" [checked]' in imported and '茶水櫃少一個杯子' in imported and '請晚班補上' in imported
                visual.append(source.stat().st_mtime)
            else:
                info['opening']=row['initial']
            visual.extend([initial.stat().st_mtime,active.stat().st_mtime])
            if 'received-first' in row:phone.append((p/row['received-first']).stat().st_mtime)
            if name.startswith('kitchen'):
                txt=active.with_suffix('.txt').read_text()
                info['eggRiceOne']='蔥花蛋拌飯' in txt and bool(re.search(r'(spinbutton|textbox) "(?:蔥花蛋拌飯\s*)?(?:備餐)?份數": "1"',txt))
            elif name.startswith('room'):
                txt=load(active.with_suffix('.json'))['roles'] if name=='room-ledger1' else active.with_suffix('.txt').read_text()
                info['savedLounge']=all(x in txt for x in ['3F 交誼廳','補杯子，剩 3 個','窗邊 🌿']) and ('radio "待修" [checked]' in txt or 'option "待修" [selected]' in txt)
            elif name=='json-notes1':
                txt=active.with_suffix('.txt').read_text()
                info['selectedWest']=all(s in txt for s in ['西區留三本','冬日巡迴 📚','branches[1].stops[1].books[0].copies']) and bool(re.search(r'copies\s*:\s*7',txt))
            elif name=='json-notes2':
                s=load(active.with_name(label+'-record.json'))
                info['selectedWest']=s['tree']==['copies:'+str(n) for n in [3,1,6,5,7,2,1.25]] and all(v in s['ui'] for v in ['西區','西區留三本','夜班手記'])
            elif name=='json-notes3':
                source=initial.with_name(label+'-open.png')
                with Image.open(source) as img:assert img.size==tuple(map(int,dim.split('x')))
                info['defaultDocument']=str(source.relative_to(p))
                visual.append(source.stat().st_mtime)
                log=initial.with_name(label+'.log').read_text()
                activeState=log.split('\nactive - ')[-1]
                info['selectedWest']='西區留三本' in activeState and '夜班手記' in activeState and 'copies' in activeState and '7' in activeState and 'chosen judging-input.json' in log
    v=datetime.fromisoformat(rec['visualAt'].replace('Z','+00:00')).timestamp()
    f=datetime.fromisoformat(rec['operationalAt'].replace('Z','+00:00')).timestamp()
    times=dict(lastMatched=iso(max(visual)),visualAt=iso(v),firstDownload=iso(min(downloads)),firstReceipt=iso(min(phone)),lastReceipt=iso(max(phone)),judgmentsAt=iso(f),lastDownload=iso(max(downloads)),observedOrder=max(visual)<=v<min(phone)<=max(phone)<f and v<min(downloads))
    if name=='room-ledger3':times['lastOpeningSheet']=iso(max(f.stat().st_mtime for f in (p/'sheets').glob('*opening*')))
    result=dict(times=times,states=detail)
    (o/(name+'-states.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(name,'order',times['observedOrder'],'active states',len(detail),'additional inspection',[(a,k) for a,d in detail.items() for k,v in d.items() if not v])
