import csv,json,sys,datetime,re
from pathlib import Path
from copy import deepcopy
out=Path(__file__).parent
def read(p):
 return json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,d):
 p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
orig=read(Path('original/show.json'))
fixed=read(Path('judging/expected-H.json'))
orig_cues=orig['cues']
changed=deepcopy(orig_cues)
changed[5].update(trigger='Door closes — after 2 beats',action='Side light to 47%',note='Après la porte, wait.\n再等兩拍。')
phone=deepcopy(orig_cues)
phone[5].update(trigger='Door closes — after 2 beats')
moved=deepcopy(changed)
moved.insert(5,moved.pop(7))
assert moved==fixed['cues']
def cid(i):return f'C-{i:03d}'
def fields(c):return {k:c[k] for k in ('trigger','action','note')}
def compare_cues(actual,expected):
 diffs=[]
 if len(actual)!=len(expected):diffs.append(['length',len(actual),len(expected)])
 for i,(v,w) in enumerate(zip(actual,expected)):
  for k,val in w.items():
   if v.get(k)!=val:diffs.append([i+1,k,v.get(k),val])
 return diffs
def audit(a,size):
 d=out/'core'/a/size
 obs=read(d/'observed.json')
 tests={x['id']:x for x in obs['steps']}
 records={}
 def state(stem,cues,n,called):
  path=d/(stem+'.json')
  if not path.exists():return None
  val=read(path)
  diffs=compare_cues(val['cues'],cues)
  for k,v in [('nextCueId',cid(n)),('calledCueIds',[cid(i) for i in called]),('show',orig['show'])]:
   if val.get(k)!=v:diffs.append([k,val.get(k),v])
  records[stem]={'file':path.name,'rows':len(val['cues']),'order':[c['id'] for c in val['cues']],'expectedNext':cid(n),'actualNext':val.get('nextCueId'),'calledCueIds':val.get('calledCueIds'),'expectedCalled':[cid(i) for i in called],'allOriginalFieldsCompared':True,'differences':diffs}
  return val
 def check(tag,**items):records[tag]=items
 def costs(t):
  actions=obs['log'][t['firstAction']:t.get('lastAction',len(obs['log']))]
  return {kind:sum(x.startswith(kind+' ') for x in actions) for kind in ('click','tap','key','input','select','open','download','dialog')}
 summary={t['id']:costs(t) for t in obs['steps']}
 if size=='1440x900':
  base=state('S0',orig_cues,1,[])
  s1=tests['CQ01']
  editors=s1.get('editors',[])
  def normalized(s):return ''.join(s.split()).lower()
  def editor_ok(x,c):
   h=normalized(x['caption'])
   return c['id'].lower() in h and normalized(c['department']+c['number']) in h and all(x.get(k)==v for k,v in fields(c).items())
  edbad=[c['id'] for x,c in zip(editors,orig_cues) if not editor_ok(x,c)]
  rows=s1.get('rows',[])
  rowbad=[c['id'] for row,c in zip(rows,orig_cues) if any(normalized(x) not in normalized(row) for x in [c['department']+c['number'],c['trigger'],c['action']])]
  check('visible',editors=len(editors),editorDifferences=edbad,rows=len(rows),rowDifferences=rowbad,identities=[x['caption'] for x in editors[15:18]])
  state('two-calls',orig_cues,3,[1,2])
  state('undo-second',orig_cues,2,[1])
  state('S2',orig_cues,3,[1,2])
  state('after-search',orig_cues,3,[1,2])
  s3=tests.get('CQ03',{})
  check('filter',query=s3.get('search'),found=s3.get('rows'),inspected=editor_ok(s3.get('inspected',{'caption':''}),orig_cues[16]),restored=len(s3.get('restoredRows',[])))
  state('edited',changed,3,[1,2])
  check('edit',visibleEdit=editor_ok(tests.get('CQ04',{}).get('inspected',{'caption':''}),changed[5]))
  state('moved',moved,3,[1,2])
  state('selected',moved,6,[1,2])
  s6=tests.get('CQ06',{}).get('states',[{'content':''}])[0]['content']
  check('selected-ui',allCorrectedText=all(normalized(x) in normalized(s6) for x in fields(changed[5]).values()),callingView=s6)
  for stem in ('H-before-close','H-reopened','H-restored','H','received'):state(stem,moved,7,[1,2,6])
  for stem in ('reopened-undo','receiver-undo'):state(stem,moved,6,[1,2])
  check('at-H',jsonRows=len(tests.get('CQ08',{}).get('rows',[])),csvRows=len(tests.get('CQ09',{}).get('rows',[])),jsonSearch=tests.get('CQ08',{}).get('search'),csvSearch=tests.get('CQ09',{}).get('search'))
  if (d/'sheet.csv').exists():
   with (d/'sheet.csv').open(encoding='utf-8-sig',newline='') as f:
    table=list(csv.reader(f))
   columns=[x.strip().lower().replace('cue id','id').replace('cue_id','id').replace('cueid','id') for x in table[0]]
   rows=[dict(zip(columns,r)) for r in table[1:]]
   check('sheet',file='sheet.csv',header=table[0],rows=len(rows),order=[x.get('id') for x in rows],sixthCue=[x for x in rows if x.get('id')=='C-006'],fraction=[x for x in rows if x.get('id')=='C-018'],differences=compare_cues(rows,moved))
  state('after-shortcuts',moved,9,[1,2,6,7])
  s10=tests.get('CQ10',{})
  note=moved[8]['note']
  expected=note[:5]+' '+(' ' if s10.get('shortcut')=='Space' else 'g')+note[5:]
  final=deepcopy(moved);final[8]['note']=expected
  check('keyboard',shownKey=s10.get('visibleGO'),key=s10.get('shortcut'),focused=s10.get('focused'),initial=s10.get('noteBefore'),space=s10.get('noteAfterSpace'),spaceExpected=note[:5]+' '+note[5:],after=s10.get('noteAfterShortcut'),expected=expected,reopened=s10.get('inspected',{}).get('note'))
  state('continued',final,9,[1,2,6,7]);state('continued-reopened',final,9,[1,2,6,7])
 else:
  state('transfer',phone,7,[1,6]);state('continued',phone,8,[1,6,7])
  s=obs['steps'][0];check('touch',states=[v['content'][:170] for v in s['states']],meta=obs['contexts'],actions=summary[s['id']])
 result={'tests':records,'actionCounts':summary}
 write(d/'parsed.json',result)
 print(a,size,'steps',list(tests), 'interrupt',obs.get('interruption',{}).get('reason','')[:80], 'differences', {k:v['differences'][:3] for k,v in records.items() if v.get('differences')})
 if size=='1440x900':
  print(records['visible'],records['filter'],records['edit'],records['selected-ui']['allCorrectedText'],records['at-H'],records['keyboard'])
  print('controls',[(x['text'],x['box']) for x in obs['controls'] if x.get('stage') in ['CQ05','CQ06']])
 else:
  print(summary,obs['log'],[(x['text'],x['box']) for x in obs['controls'] if 'next' in x['text'].lower() or 'Save' in x['text']])
if __name__=='__main__':
 for a in sys.argv[1:] or ['Y22','Y26','Y19','Y25']:
  for size in ('1440x900','390x640','320x480'):
   if (out/'core'/a/size/'observed.json').exists():audit(a,size)

