from pathlib import Path
import sys,json,math,re
p=Path(sys.argv[1]);read=lambda name:json.load((p/name).open());info={};issues=[]
def row(name,n):
 t=read(name+'.json')['trace'];return next(i for i in t if i['label']==n)
def check(a,b,case):
 if a!=b:issues.append([case,a,b])
def near(a,b,case,tolerance=.0051):
 if abs(float(a)-float(b))>tolerance:issues.append([case,a,b])
for w in [1440,390,320]:
 counts={};info[w]=counts
 for name in ['input','docs','paints','values','actions','finish','filesystem','filesystem-open','matched']:
  logs=[read(f.relative_to(p))for f in (p/name).glob(f'{w}-*.json')]
  counts[name]=sum(len(d.get('trace',[]))for d in logs if isinstance(d,dict))
 for n in ['letters','multi']:
  f=f'input/{w}-{n}';tr=lambda k:row(f,k)
  check(tr('reverse')['text'],tr('revoke')['text'],f+' cancel')
  check(tr('reverse')['text'],tr('undo-revoke')['text'],f+' undo')
  check(tr('delete')['text'],tr('delete-redo')['text'],f+' delete')
  check(tr('commit2')['text'],tr('y2')['text'],f+' ime')
  check(tr('forward')['text'],tr('uncut')['text'],f+' cut')
  check(tr('branch')['history'][1],0,f+' branch')
 for n in ['twinIris','dyIris']:
  for folder,k in [('input','tight'),('input','native'),('docs','legacy')]:
   f=f'{folder}/{w}-{k}-{n}';tr=lambda k:row(f,k)
   for m in ['navigate','restore','undo-replace2','undo-word']:
    check(tr('before')['geom'][n],tr(m)['geom'][n],f+' '+m)
   check(tr('cross')['text'],tr('undo-replace2')['text'],f+' selection')
 for n in ['multi','shift']:
  f=f'paints/{w}-{n}';tr=lambda k:row(f,k)
  check(sorted(tr('box-remove')['sel']),['arcIris','setIris','twinIris'],f+' exclude')
  for shape in ['aIris','bIris','twinIris','leafIris','fruitIris','arcIris']:
   check(tr('all')['shapes'][shape]['color'],'rgb(150, 21, 178)',f+' '+shape)
   check(tr('all')['shapes'][shape]['outline'],tr('text')['shapes'][shape]['outline'],f+' '+shape+' stroke')
   check(tr('before-all')['shapes'][shape]['color'],tr('single-redo')['shapes'][shape]['color'],f+' '+shape+' undo')
  check(tr('all')['shapes']['boxIris']['color'],tr('text')['shapes']['boxIris']['color'],f+' excluded')
 f=f'paints/{w}-palette';tr=lambda k:row(f,k)
 for i,n in enumerate(['created','green','moved','rename','change','reorder','remove','delete'],1):
  for key in ['palette','swatches']:
   check(tr('redo-'+str(i))[key],tr(n)[key],f+' redo '+key+str(i))
  for shape in ['x','fill']:check(tr('redo-'+str(i))['shapes']['boxIris'].get(shape),tr(n)['shapes']['boxIris'].get(shape),f+' redo '+shape+str(i))
 for g in ['base','round','units']:
  f=f'values/{w}-{g}';l=read(f+'.json')['trace'];restored=read(f'values/{w}-reopen-{g}.json')['trace']
  for i,t in enumerate(l):
   if not t.get('mode'):continue
   k={'rect_width':'width','rect_height':'height','selected_x':'x','selected_y':'y','rect_rx':'rx','opacity':'opacity','angle':'transform'}[t['id']]
   prev=l[i-1]['shapes']['boxIris'].get(k,'0');value=t['shapes']['boxIris'].get(k,'0')
   if i+2<len(l)and l[i+1]['label'].endswith('undo'):
    if k!='transform':
     near(l[i+1]['shapes']['boxIris'].get(k,'0'),prev,f+' '+t['label']+' undo')
     near(l[i+2]['shapes']['boxIris'].get(k,'0'),value,f+' '+t['label']+' redo')
   if k not in ['opacity','transform']and t['commit']!='Escape' and not t['value'].startswith('-9'):
    num,unit=re.fullmatch('([-0-9.]+)(.*)',t['value']).groups();m=96/25.4 if g=='base' else 1
    expected=float(num)*{'':m,'px':1,'mm':96/25.4,'cm':96/2.54,'pt':4/3,'pc':16,'in':96,'%':2.54 if k in ['y','height'] else 2.22}[unit]
    if t['commit'] in ['ArrowUp','up']:expected+=m
    if t['commit'] in ['ArrowDown','down']and (k in ['x','y']or expected>=m):expected-=m
    near(value,expected,f+' '+t['label']+' geometric')
    name=f'{w}-{g}-step{t["label"].split("-")[0]}.svg'
    r=next((v for v in restored if v['label']==name),None)
    if r:near(r['shapes']['boxIris'].get(k,'0'),expected,f+' '+t['label']+' reopen')
 for n in ['timed','before']:
  check(row(f'matched/{w}-{n}','immediate')['reopened'],True,f'{w} {n} menu')
 check(row(f'matched/{w}-layer','newLayer')['layers'][-1],'Tidepool',f'{w} layer')
 for i in range(3):
  f=f'finish/{w}-clicks'
  for m in ['key','history','palette']:check(row(f,m+str(i))['focus'][0],'BODY',f+' '+m+str(i))
  check(row(f,'double'+str(i))['focus'][0],'text',f+' double'+str(i))
print('records',info,'issues',len(issues));print(str(issues)[:1400])
json.dump(dict(records=info,observations=issues),Path(sys.argv[2]).open('x'),indent=2,ensure_ascii=False)
