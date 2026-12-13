"""Read actual browser downloads. Keep the supplied CSV and JSON scoring paths independent."""
from pathlib import Path
import json, csv, sys, subprocess
from decimal import Decimal as D
from copy import deepcopy
from tools import meter as m
here=Path(__file__).resolve().parent
base=here/(sys.argv[1] if len(sys.argv)>1 else 'first')
def dump(data,name):
    name.write_text(json.dumps(data,ensure_ascii=False,indent=2,default=str)+'\n')
def check(d):
    log=json.loads((d/'run.json').read_text())
    info={'files':{},'ui':{},'pairs':[]}
    for jsonname,csvname in [('M11-export.json','M10-export.csv'),('M11-return.json','M11-return.csv')]:
        r=subprocess.run([sys.executable,str(here/'tools/meter.py'),'meter',jsonname,csvname],cwd=d,capture_output=True,text=True)
        info['pairs'].append({'json':jsonname,'csv':csvname,'exit':r.returncode,'out':r.stdout,'err':r.stderr})
    for item in log['downloads']:
        name=item['file']; path=d/name; tag=path.stem
        status={'result':'pass'}
        info['files'][name]=status
        try:
            if path.suffix=='.csv':
                status['matched']=m.spreadsheet_data('meter',path)
                with path.open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f,strict=True))
                status.update(columns=list(rows[0]),meterIDs=sorted(set(r['meterId'] for r in rows)),rows=[r for r in rows if r['readingId'] in ['n4','n5','w2']])
                continue
            doc=m.read(path)
            by=m.by_id(doc['readings'])
            meters=m.by_id(doc['meters'])
            idx=m.intervals(doc)
            status.update(meterIDs=list(meters),counts={i:sum(r['meterId']==i for r in by.values()) for i in meters},readings=len(by),rows=[by[k] for k in ['n4','n5','w2'] if k in by],intervals=idx)
            if tag in ['M01-clean-sample','M04-house']:
                m.equal('counts',status['counts'],dict(H1=7,G1=3))
                for id,latest in [('H1','8528.320'),('G1','254.711')]:
                    rec=max((r for r in by.values() if r['meterId']==id),key=lambda r:r['at'])
                    m.equal('latest '+id,rec['kWh'],D(latest))
                high=next(r for r in by.values() if r['note']=='Car charged')
                m.equal('high',idx[high['id']][2:],(1440,D(41)))
                earlier=next(r for r in by.values() if r['at']=='2026-05-06T07:30' and r['meterId']=='H1')
                m.equal('earlier',idx[earlier['id']][2:],(2880,D(18)))
                continue
            if tag.startswith('M08'):
                m.equal('meters',meters,{'PV-2':dict(id='PV-2',name='Pump')})
                rows=sorted(by.values(),key=lambda r:r['at'])
                m.equal('count',len(rows),2 if tag=='M08-second' else 1)
                for r,(date,total) in zip(rows,[('2026-07-12T15:24','0'),('2026-07-13T15:24','1.275')]):
                    m.fields('reading',r,dict(meterId='PV-2',at=date,kWh=D(total),note=''))
                continue
            raw=tag in ['M01-baseline-cancel','M01-baseline-undo','M02-source','M05-cancel','M05-undo']
            expected=deepcopy(m.garden if raw else m.corrected)
            if tag=='M06-insert':
                new,=set(by)-set(m.by_id(expected['readings']))
                expected['readings'].append(dict(id=new,meterId='N-7',at='2026-06-03T06:00',kWh=D('408.625'),note=''))
            elif tag=='M07-moved':
                expected=m.change(expected,'readings','n5',meterId='N-8',at='2026-06-05T18:23')
            elif tag=='M07-deleted':
                expected['readings']=[r for r in expected['readings'] if r['id']!='n5']
            elif tag=='M11-edited':
                expected=m.change(expected,'readings','n5',kWh=D('403.485'))
            m.compare_group('meters',meters,m.by_id(expected['meters']))
            m.compare_group('readings',by,m.by_id(expected['readings']))
        except Exception as e:
            status.update(result='fail',reason=str(e))
    cp=log['checkpoints']
    for name,s in cp.items():
        dial=s['dialog'] or {}
        info['ui'][name]=dict(meter=s['meter'],rows=len(s['rows']),focus=s['focus'],docWidth=s['docWidth'],dialogWidth=dial.get('width'),scroll=s['scroll'],error=dial.get('error'),status=s['status'],actions=s['actionN'])
    if 'M12-L4' in cp:
        seq=[a for a in log['actions'] if a['phase']=='M12']
        info['M12']={'tabs':sum(a['target'] in ['Tab','Shift+Tab'] for a in seq if a['op']=='key'),'taps':sum(a['op']=='tap' for a in seq),'focus':[cp['M12-'+t]['focus'] for t in ['cancel-open','cancel','saved','undo','final','L4']]}
        for key,start in [('M12-cancel','N7'),('M12-saved','cancel'),('M12-undo','saved'),('M12-final','undo'),('M12-L4','final')]:
            steps=log['actions'][cp['M12-'+start]['actionN']:cp[key]['actionN']]
            info['M12'][key]=dict(actions=len(steps),tabs=sum(a['target'] in ['Tab','Shift+Tab'] for a in steps if a['op']=='key'),taps=sum(a['op']=='tap' for a in steps))
    dump(info,d/'inspection.json')
    failures={n:v.get('reason') for n,v in info['files'].items() if v['result']!='pass'}
    print(d.relative_to(here),len(info['files']),failures,[x['out'].strip().replace('\n',' / ') for x in info['pairs']],info.get('M12'))
for alias in ['Z16','Z24','Z12','Z08']:
    for width in (1440,390,320):
        d=base/alias/str(width)
        if (d/'run.json').exists() and 'endedAt' in json.loads((d/'run.json').read_text()): check(d)

