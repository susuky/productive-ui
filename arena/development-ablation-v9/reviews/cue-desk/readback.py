import csv, json, copy, os,itertools,glob,datetime
from pathlib import Path
root=Path(__file__).parent.resolve()
os.chdir(root)
def read(p):
 with open(p,encoding='utf-8-sig') as f: return json.load(f)
def write(p,o):
 with open(p,'w',encoding='utf-8') as f:json.dump(o,f,ensure_ascii=False,indent=2)
source=read('../show.json');h=read('../judging/expected-H.json')
def cid(n):return f'C-{n:03d}'
def cue(a,n):return next(c for c in a['cues'] if c['id']==cid(n))
def call(d,n):
 i=next(i for i,c in enumerate(d['cues']) if c['id']==cid(n))
 assert d['nextCueId']==cid(n)
 d['history'].append(dict(type='call',id=cid(n),wasCalled=cid(n) in d['calledCueIds']))
 if cid(n) not in d['calledCueIds']:d['calledCueIds'].append(cid(n))
 d['nextCueId']=d['cues'][i+1]['id'] if i+1<len(d['cues']) else None
def jump(d,n):
 d['history'].append(dict(type='jump',id=cid(n),previous=d['nextCueId']))
 d['nextCueId']=cid(n)
def edit(d,n,**fields):
 x=cue(d,n);d['history'].append(dict(type='edit',id=cid(n),index=d['cues'].index(x),before={k:x[k] for k in fields}))
 x.update(fields)
def move(d,n,to):
 x=cue(d,n);d['history'].append(dict(type='move',id=cid(n),index=d['cues'].index(x),before={}))
 d['cues'].remove(x);d['cues'].insert(next(i for i,c in enumerate(d['cues']) if c['id']==cid(to)),x)
def state(kind):
 d=copy.deepcopy(source);call(d,1)
 if kind=='recalled':jump(d,1);return d
 if kind=='last-end':jump(d,1);jump(d,24);call(d,24);return d
 if kind=='last-undo':jump(d,1);jump(d,24);jump(d,3);return d
 mobile=kind in ('called','continued')
 if not mobile:call(d,2)
 fields={'trigger':'Door closes — after 2 beats'}
 if not mobile:fields['action']='Side light to 47%'
 if not mobile and kind!='visual':fields['note']='Après la porte, wait.\n再等兩拍。'
 edit(d,6,**fields)
 if not mobile:move(d,8,6)
 jump(d,6)
 if kind=='correct':return d
 call(d,6)
 if kind in ('continue','10-final','continued'):call(d,7)
 if kind=='10-final':edit(d,9,note=cue(d,9)['note']+' g')
 if kind=='compat':edit(d,7,note=cue(d,7)['note']+' Rehearsal B')
 return d
def check_output(p,kind):
 a=state(kind)
 if p.endswith('.csv'):
  with open(p,encoding='utf-8-sig',newline='') as f:r=csv.DictReader(f);b={'cues':list(r)};names=r.fieldnames
 else:b=read(p);names=list(b['cues'][0])
 diffs=[];fields=list(a['cues'][0])
 if names!=fields:diffs.append(dict(expected=fields,found=names))
 for i,(ex,got) in enumerate(itertools.zip_longest(a['cues'],b['cues'],fillvalue={}),1):
  for k in set(ex)|set(got):
   if ex.get(k)!=got.get(k):diffs.append(dict(row=i,field=k,expected=ex.get(k),found=got.get(k)))
 if not p.endswith('.csv'):
  for k in ('show','calledCueIds','nextCueId','history'):
   if a[k]!=b.get(k):diffs.append(dict(field=k,expected=a[k],found=b.get(k)))
 return dict(file=p,case=kind,rows=len(b['cues']),fields=names,checked=len(fields)*len(a['cues']),differences=diffs,order=[c['id'] for c in b['cues']],cue6=cue(b,6),cue18=cue(b,18),**({} if p.endswith('.csv') else dict(show=b['show'],called=b['calledCueIds'],next=b['nextCueId'],events=[z['type']+' '+z['id'] for z in b['history']],cue9=cue(b,9))))
def main():
 cases=[]
 for alias in ('G12','G47'):
  for w in (1440,390,320):
   cases.append((f'visual/{alias}-{w}-handoff.json','visual'))
   for f in (['08-H.json','09-sheet.csv','10-final.json'] if w==1440 else ['called.json','continued.json']):
    cases.append((f'core/{alias}-{w}/{f}',f.split('.')[0]))
 for alias in ('G12','G47','original'):
  for w in (1440,320):
   for kind in ('continue','correct'):
    cases.append((f'branches/{kind}/{alias}-{w}/post.json',kind))
  for f in ['recalled','last-end','last-undo']:
   cases.append((f'extra/scene/{alias}-320/{f}.json',f))
  for name,kind in [('before','10-final'),('after','10-final'),('undo','continue')]:cases.append((f'extra/upgrade/{alias}-1440/{name}.json',kind))
  if alias=='G47':cases.append((f'extra/compat/{alias}-1440/compat.json','compat'))
  cases.append((f'extra/retry-compat/{alias}-1440/compat.json','compat'))
 cases.append(('extra/seed/original-1440/original-H.json','original-H'))
 results={p:check_output(p,k) for p,k in cases if os.path.exists(p)}
 assert all(h[k]==state('08-H')[k] for k in h)
 write('readback.json',dict(utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),method='從 show.json 依每次動作獨立計算順序、叫場標記、下一筆與歷史，按列比對七欄原值。CSV 採 UTF-8-sig、newline 空字串與 csv.DictReader。',files=results))
 print(len(results),'files read,',sum(v['checked'] for v in results.values()),'cue field comparisons');print([(p,v['differences'][:2]) for p,v in results.items() if v['differences']]);print('remaining',[p for p,k in cases if p not in results])
if __name__=='__main__':main()
