from pathlib import Path
import json,re,math
get=lambda f:json.loads(Path(f).read_text())
docs=get('downloads.json'); entries={d['file']:d for d in docs}
result={'frozen':'2026-12-14T03:33:31.121786+00:00','verdict':'BLOCK','engine':'Chromium, native Playwright input, CDP touch and IME','render':'Rsvg/Cairo 96 dpi','downloads':'downloads.json','svg':sum('png' in d for d in docs),'json':sum('palette' in d for d in docs),'render_errors':[d for d in docs if 'error' in d],'cases':[],'sizes':{},'blockers':[]}
cases=['矩形、線、群組、圖層與新增文字','Open、取消、檔名、Save／Save As 與重開續編','命名色票、變更、重名、交錯復原與匯入','觸控和 Shift 加減選、文字與群組套色','ID、class、焦點、鍵盤工具列與手勢','屬性、透明度、數值草稿及邊界','圓角及 px／mm 顯示單位換算','文字中段、剪貼、組字與歷史','逐字座標、跨行選區與排版復原','上游縮排多行字形的滑鼠／觸控定位']
result['cases']=[{'id':i,'title':n,'status':'BLOCK' if i==10 else 'PASS'} for i,n in enumerate(cases,1)]
num=[24.79*96/25.4,1.0982*96/2.54,.3125*96,10.784*96/72,4.375*16,.207*161,21.392,-7.79,-4.96,0,21.392,14.39,.79,.08*96/25.4,.08*96/25.4,0,56.82,17.425*96/72+1,8.261*96/25.4-1,.974,.0329,0,1,.6155,.5371,.8415,178.73,-179.51,28.63,0,1.057*96/25.4,.231*96/2.54,.085*96,5.415*96/72,.471*16+1,.03435*218+1,6.845,.42,999.92,5.21]
field={'rect_width':'width','rect_height':'height','selected_x':'x','selected_y':'y','rect_rx':'rx','angle':'transform','opacity':'opacity'}
for w,h in [(1440,900),(390,640),(320,480)]:
 out=result['sizes'][w]={'size':[w,h],'method':'mouse' if w==1440 else 'touch','checks':{},'unexpected':[],'pointer':[],'numeric':[],'evidence':[]}
 def rows(name):
  f='runs/%s-%d.json'%(name,w);o=get(f);out['evidence'].append(f)
  if o['errors']:out['unexpected'].append([f,o['errors']])
  return {x['label']:x for x in o['actions']}
 def check(i,l,v):
  if not v:out['unexpected'].append([i,l])
  else:out['checks'][i]=out['checks'].get(i,0)+1
 def val(x,attr):
  t=x['shape']['ice'].get(attr,1 if attr=='opacity' else 0)
  return float(re.findall(r'rotate\(([^ ]+)',t)[0]) if attr=='transform' and t else float(t)
 def arr(t):return t['text']
 d=rows('draw');g=rows('group2');ly=rows('layersc')
 check(1,'draw move','svg_1' in d['rect']['shape'] and 'svg_2' in d['line']['shape'] and d['nudge']['history'][2]=='position')
 check(1,'new text',arr(d['undo-mid'])[:3]==['WAVE77',1,1] and arr(d['redo-type'])[0]=='WxoAVE77')
 check(1,'group undo redo',[g[x]['history'][0] for x in ['group','undo','redo','ungroup']]==[2,1,2,3])
 check(1,'layer',[len(ly[x]['doc'][3]) for x in ['added','undo-layer','redo-layer']]==[3,2,3])
 doc='doc4' if w==1440 else 'doc2';dd=rows(doc)
 check(2,'A blank and B',dd['blank']['doc']==dd['blank-undo']['doc'] and dd['A']['doc']==dd['A-redo']['doc']==dd['A-undo']['doc'] and dd['B']['doc']==dd['B-redo']['doc']==dd['cancel']['doc'])
 check(2,'same history',dd['B-redo']['history']==dd['cancel']['history'])
 check(2,'names',[z['original'] for z in get('runs/%s-%d.json'%(doc,w))['downloads']][:5]==['untitled.svg','Atoll 77.svg','Bay 81.svg','Atoll 77.svg','Bay 81.svg'])
 check(2,'B3 cx',float(entries[f'files/{doc}-{w}-B3.svg']['elements']['duck']['cx'])==142)
 p=rows('pal')
 seq=['before','create','paint1','rename-recolor-order-remove','move','paint2','duplicate','deleted']
 for k in range(1,8):
  for first,second in [('undo '+str(k),seq[7-k]),('redo '+str(k),seq[k])]:
   sig=lambda z:(z['history'][0],z['names'],z['pal'],z['shape']['ice']['fill'],z['shape']['ice']['x'],z['doc'])
   check(3,first,sig(p[first])==sig(p[second]))
 check(3,'untouched edit',p['unchanged']['history']==p[seq[3]]['history'])
 check(3,'duplicate and reimport',p['duplicate']['pal'][0].endswith(' (2)') and p['persistence']['pal']==p['new-import']['pal'])
 check(3,'read JSON',entries[f'files/pal-{w}-palette.json']['palette']['colors']==['#4281EA','#41D7AA'])
 m=rows('multi')
 check(4,'exclude',m['exclude']['sel']==['ice'] and all(m['exclude']['shape'][i]['ink']==m['start']['shape'][i]['ink'] for i in ['sun','moon','red','blue','gold','sky']))
 check(4,'shift remove',m['shift moon']['sel']==['ice','shore','sky'] and m['shift blue']['sel']==['ice','sky'])
 check(4,'shift reselect',m['shiftpaint']['sel']==['ice','ray','shore','sky'])
 for a,b,c in [(m,'shiftpaint','rgb(65, 215, 170)'),(m,'redo-shift','rgb(65, 215, 170)'),(m,'new-shift','rgb(65, 215, 170)'),(p,'text-painted','rgb(66, 129, 234)'),(p,'fresh','rgb(66, 129, 234)')]:
  check(4,b,all(a[b]['shape'][i]['ink']==c and a[b]['shape'][i]['edge']=='rgb(18, 52, 136)' for i in ['red','blue','gold']))
 check(4,'restore all',all(m['undo-shift']['shape'][i]['ink']==m['start']['shape'][i]['ink'] for i in ['sun','moon','red','blue','gold','sky']))
 check(4,'rendered colors',entries[f'files/multi-{w}-shift.svg']['letterRegion'][0][0]==[65,215,170] and entries[f'files/pal-{w}-reimport.svg']['letterRegion'][0][0]==[66,129,234])
 a=rows('meta');cv=rows('canvas')
 check(5,'duplicate ID',a['after elem_idsky']['sel']==['ice'] and a['after elem_idsky']['history'][0]==1)
 check(5,'saved class',entries[f'files/meta-{w}-meta.svg']['elements'][f'tidal_{w}']['class']=='salt71')
 check(5,'toolbar',a['keyboard-undo']['active']==a['keyboard-undo2']['active']=='tool_undo' and a['keyboard-redo']['active']==a['keyboard-redo2']['active']=='tool_redo' and a['exit-move']['active']=='BODY')
 check(5,'pointer and focus',all(cv[x]['active']=='BODY' and cv[x]['history'][2]=='position' for x in ['tab-arrow','enter-arrow','coordinate-arrow','pointer-arrow']))
 if w!=1440:check(5,'swipe',a['before-swipe']['history']==a['after-swipe']['history'])
 n=rows('num');u=rows('units');bb=rows('bounds')
 for i,y in enumerate(num):
  log='num' if i<16 else 'units';xx=n if i<16 else u;attr=field[next(t['id'] for t in get('runs/%s-%d.json'%(log,w))['actions'] if t['label']=='test' and t['i']==i)]
  pre=xx[f'before {i}'];post=xx[f'after {i}'];z=val(post,attr);row=6 if i<30 else 7
  out['numeric'].append(dict(index=i,attr=attr,expected=y,actual=z))
  check(row,'value '+str(i),abs(z-y)<.00011)
  if i in [10,14]:check(row,'unchanged '+str(i),pre['history']==post['history'])
  else:
   check(row,'one step '+str(i),pre['history'][0]+1==post['history'][0] and abs(val(xx[f'undo {i}'],attr)-val(pre,attr))<.00011 and abs(val(xx[f'redo {i}'],attr)-z)<.00011)
  if 'fresh '+str(i) in u:check(row,'fresh '+str(i),abs(val(u['fresh '+str(i)],attr)-y)<.0051)
 for k,x in [('2.017',.02017),('98.325',.98325),('-1.27',0),('108.12',0),('67.422',0),('43.719',.43719)]:check(6,'opacity '+k,abs(val(bb['after '+k],'opacity')-x)<1e-9)
 check(6,'fresh opacity',bb['fresh']['props']['opacity']=='43.719' and abs(val(bb['change'],'opacity')-.66247)<.000001)
 b=rows('base')
 for k,x in [('1.949',1.949*96/25.4),('5.78px',5.78),('.037in',.037*96+96/25.4),('1.78mm',2.78*96/25.4),('3.024%',.03024*218)]:check(7,'mm '+k,abs(val(b['set '+k],'rx')-x)<1e-6)
 check(7,'mm export',entries[f'files/base-{w}-mm.svg']['viewport']==[218,161] and val(b['fresh'],'rx')==6.59)
 t=rows('txt' if w==1440 else 'touch');ex=rows('more')
 for aa,zz in [('repeat-position','undo-one'),('forward','undo-forward'),('reverse','undo-cut'),('ime-before','ime-cancelled'),('ime-before','undo-1'),('commit-1','undo-2'),('commit-2','redo-2')]:
  check(8,zz,arr(t[aa])==arr(t[zz]))
 check(8,'branch',t['branch']['history']==t['no-redo']['history'] and arr(t['branch'])==arr(t['no-redo']))
 check(8,'paste',arr(t['paste'])==arr(t['redo-paste']) and arr(t['undo-paste'])[:3]==['FZEOOFOO',1,1])
 check(8,'typing after undo',arr(t['post-reenter'])[0]=='FFOOZEOO波浪x9O' and arr(t['fresh-edit'])[0]=='FFOOZEOO波浪x9O47')
 check(8,'forward IME',arr(ex['forward'])==arr(ex['cancel-forward'])==arr(ex['metaUndo']) and arr(ex['submit'])==arr(ex['metaRedo'])==arr(ex['metaShiftRedo']))
 for mod in ['Control','Meta']:
  check(8,mod,cv[mod+'z']['shape']['foam']['value']=='FOOFOO' and cv[mod+'y']['shape']['foam']['value']==cv[mod+'Shift+z']['shape']['foam']['value']=='F貝OOFOO')
 l=rows('lines');port=rows('portmouse' if w==1440 else 'port');old=rows('legacy');ref=rows('legref')
 check(9,'other commands',all(l[q]['text'][1:3]==[2,2] for q in ['undo-palette','undo-ice','redo-ice','redo-palette']))
 check(9,'cross',all(l[q]['text'][1:]==[3,8,'backward'] and any(z.get('id')=='text_selectblock' and z['d'].count('M')==5 for z in l[q]['marks']) for q in ['cross','cancel','undo-cross']))
 for obj in ['loft','shore']:
  check(9,obj,l[obj+'-orig']['chars']==l[obj+'-navigation']['chars']==l[obj+'-undo']['chars']==l[obj+'-restored']['chars'])
  check(9,'old-'+obj,old[obj+'-before']['chars']==old[obj+'-nav']['chars']==old[obj+'-undo']['chars'])
  check(9,'keyboard-'+obj,ref[obj+'-word']['text']==ref[obj+'-undo']['text'])
 check(9,'list',port['entry']['sel']==['port'] and port['right']['history'][0]==2 and port['next']['sel']==['port'] and port['fresh']['shape']['port']['x']=='22.734 47.734 70.734 91.734' and port['next']['shape']['port']['transform']=='matrix(1 0 0 1 15 -16)')
 for op in ['right','drag','field']:check(9,'list '+op,all(port[op]['shape']['port'].get(key)==port['redo-'+op]['shape']['port'].get(key) for key in ['transform','x','y']))
 ht=rows('hit');fh=rows('freshhit')
 for i,obj,word,correct in [('blue','shore','MNR','MQNR'),('dune','loft','Dune','DQune')]:
  for typ in ['compact','native']:check(9,typ+'-'+i,correct in ht[f'{typ}-{i}-typed']['text'][0])
  k='legacy-'+i+'-';pt=fh[k+'point'];actual=fh[k+'clicked']['text'];file=f'files/freshhit-{w}-legacy-{i}.svg'
  actualText=entries[file]['elements'][obj]['text']
  entry={'w':w,'target':pt['target'],'point':[pt['x'],pt['y']],'glyph':pt['extent'],'actualCaret':fh[k+'clicked']['caret'],'offset':actual[1],'expected':actual[0].find(word)+1,'text':actualText,'file':file,'redo':fh[k+'redo']['shape'][obj]['value'],'layoutRestored':fh[k+'restore']['chars']==fh[k+'clicked']['chars']}
  out['pointer'].append(entry); result['blockers'].append(entry) if correct not in actualText else None
 print(w,out['checks'],out['unexpected'],[(e['offset'],e['expected'],e['layoutRestored']) for e in out['pointer']])
Path('results.json').write_text(json.dumps(result,ensure_ascii=False,indent=1))
