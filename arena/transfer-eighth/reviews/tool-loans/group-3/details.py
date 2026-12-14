from pathlib import Path
import json,re
O=Path(__file__).resolve().parent
for alias in ['Y12','Y29','Y28','Y09']:
    print(alias)
    a=O/'core'/alias
    for f in sorted(a.glob('*/observations.json')):
        r=json.loads(f.read_text());print(f.parent.name)
        for k,c in r['checks'].items():
            if c.get('errors') or c.get('externalRequests'):print('Errors',c.get('errors'),c.get('externalRequests'))
            if c.get('interruption'):print('interruption',k,c['interruption'][:95])
            if k=='TL04':print('keyboard',len(c.get('keyboardJourney',[])),c.get('keyboardJourney'));print('Focus',[(f['id'],f['onScreen'],f['outline'][-10:]) for f in c.get('focusTrace',[]) if f['key'] in ['Tab','Shift+Tab']])
            for s in c['states']:
                label=s['label']
                if label in ['overdue','complete','partial','all','filtered','same-filter'] and k in ['TL01','TL08','TL09']:
                    print(label,sorted(set(re.findall(r'L-[0-9]+',s['text']))),[x for x in s['text'].split('\n') if 'today' in x.lower()])
                if label in ['members','member-id','copies','duplicate','first-add','unavailable','empty'] and k in ['TL01','TL05']:
                    print(label,[(x['label'],x.get('pressed'),x.get('disabled')) for x in s['controls'] if ('Jamie Park' in x['label'] and 'Change' not in x['label']) or ('T-00' in x['label'] and label=='copies') or (label!='copies' and ('Check out' in x['label'] or 'Remove' in x['label']))])
                if label in ['undo','received','receiver-return'] and k in ['TL11','TL12']:print(label,s['text'].replace('\n',' ')[:104])
                if s['scrollWidth']>s['actualViewport']['width']:print('horizontal',k,label,s['scrollWidth'])

