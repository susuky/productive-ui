from parse import aliases,sizes,read,save,stamp,east,west,changed,dot,nodes,edges,Path,sys
suffix=sys.argv[1] if len(sys.argv)>1 else '01'
dest=Path(sys.argv[2]) if len(sys.argv)>2 else Path('measurements.json')
def loc(which,a,size,leaf='observed.json'):
 return str(Path(which+'-'+suffix)/a/size/leaf)
def get(which,a,size):return read(loc(which,a,size))
def start(s):return s.get('dot')==dot and s['engine']=='neato' and sorted(s['nodeIds'])==sorted(nodes) and sorted(s['edges'])==sorted(edges)
def selected(s,id='east',note=east):return s.get('selected')==id and s['note']==note
def match_output(v):return v['nodeMatch'] and v['edgeMatch'] and v.get('matchesVisibleOutput',True)
def verified_svg(v):return match_output(v) and v['labelsCorrect'] and v['nodeCount']==7 and v['arrows']==9 and v['edgeLabels']=={'east->archive':'draft','archive->east':'return'} and len(v['allTexts'])==9
def load_file(f):return f['dotExact'] and f['engine']=='neato' and f['selected']=='east' and f['notesExact']
def passed(ok):return 'pass' if ok else 'fail'
g11={
 'Y25':'main.js 383 綁定 copyShareURL 129–137，原有 rawContent 經 LZString 壓縮後寫入目前 URL 的 compressed 與 engine。review.js 273–287 填入可選註記的欄位，main.js 454–456 由 compressed 載入。',
 'Y31':'main.js 433 綁定 copyShareURL 172，轉給 review.js 82–93 的 share。編輯與分享共用 21–38 的 snapshot、link，DOT 有變才重算壓縮字串，保留原生 engine、compressed 並在片段附註記。main.js 494–496 使用原解碼載入分支。',
 'Y18':'main.js 449 綁定 copyShareURL 168–172，呼叫 158–166 的 reviewURL，組合原生 engine、compressed 及額外 review 參數，開啟可選取欄位。511–515 解碼載入。',
 'Y24':'main.js 428 綁定 copyShareURL 146–154，直接將 DOT 壓縮至原生 compressed、設定 engine 及 review。review.js 37–45 顯示可選取欄位，main.js 489–491 從 compressed 載入。'}
access={'Y25':'桌面直接 Open review／Save review，手機由 Graph options 進入。','Y31':'More options → Open review file／Save review file，Share 對話框也看得到這兩個入口。','Y18':'File and examples → Open review／Save review file。','Y24':'桌面 Open 和 Save review，手機直接按儲存圖示，開啟在左上角品牌選單。'}
identity={'Y25':'面板標題列的 east 或 west、DOT 區的 ID 與圖中黃點。','Y31':'紫色選中節點對應面板 Review 旁的 ID，另一顆有註記的節點用虛線。','Y18':'圖中選中點呈深藍，Node 選單顯示 Review · east 或 Review · west。','Y24':'兩顆 Review 內分列 east 與 west，面板的 ID 及圖上黃點同時可見。'}
env={'viewports':[[1440,900],[390,640],[320,480]],'locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','mobile':'Chromium touch emulation (isMobile & hasTouch), Chromium native touch drag','chromium':get('work','Y25',sizes[0])['browser'],'entry':'http://product.test/site/index.html','network':'同一 HTTP origin 本機供檔。所有外部請求在導航前攔截。','node':'24.15.0','playwright':'1.65.2'}
uproot=loc('upstream-share','Y25',sizes[0]);up=get('upstream-share','Y25',sizes[0])
uphost=get('upstream-host','Y25',sizes[0])['states']['01-original']
upe=get('upstream-engines','Y25',sizes[0])['states']
extra={'originalShare':{'source':'Y25/upstream/main.js 164–200、465、525–527','requests':up['blocked'],'errors':up['errors'],'urlFile':loc('upstream-share','Y25',sizes[0],'original-url.txt'),'observed':uproot,'trace':loc('upstream-trace','Y25',sizes[0]),'parsed':'parsed-'+suffix+'/upstream.json','received':start(up['states']['05-link-receiver'])},'originalSettings':{'first':loc('upstream-host','Y25',sizes[0]),'repeat':loc('upstream-search','Y25',sizes[0]),'fresh':loc('upstream-keys','Y25',sizes[0]),'outcome':'原版 Ctrl+F 搜尋後關閉再立即 Ctrl+,，兩次都未展開設定。從剛點入的 Ace 以 Ctrl+, 開啟並選 Emacs 成功。'},'originalEngines':loc('upstream-engines','Y25',sizes[0])}
data={'task':'graph-notes','group':3,'judgedAt':stamp(),'environment':env,'hostBaseline':extra,'products':[]}
for a in aliases:
 path='parsed-'+suffix+'/'+a+'/'
 host=read(path+'host.json')
 tabs=get('tabs',a,sizes[0]);tb=tabs['states']
 trace=get('trace',a,sizes[0]);calls=[x['name'] for f in trace['trace'] for x in f['functions'] if x['calls']>0]
 product={'alias':a,'checks':[],'actualDownloads':[],'firstFailures':[],'recovery':[],'browserErrors':[],'viewport':[],'majorDataLoss':{'observed':False,'evidence':[]},'hostFiles':path+'host.json','hostDifferences':[],'shareMethod':g11[a]}
 checks=[{'id':f'G{i:02d}','byViewport':[],'evidence':[]} for i in range(1,13)]
 for size in sizes:
  h=get('host',a,size) if suffix!='01' else read('host-02/'+a+'/'+size+'/observed.json')
  hostfolder='host-'+suffix if suffix!='01' else 'host-02'
  w=get('work',a,size);out=get('output',a,size);share=get('share',a,size);cross=get('cross',a,size);eng=get('engines',a,size);s=w['states'];states=h['states']
  parsed=path+size+'.json';r=read(parsed);native=r['native'];px=native['png']
  parser_files=r['files'];f7,f8,fe,ff=parser_files
  evidence={'work':w,'output':out,'share':share,'cross':cross,'engines':eng}
  if size==sizes[0]:evidence.update({'keys':get('keys',a,size),'search':get('search',a,size),'tabs':tabs,'trace':trace})
  for name,run in list(evidence.items())+[('host',h)]:
   folder=hostfolder+'/'+a+'/'+size if name=='host' else str(Path(loc(name,a,size)).parent)
   for item in run['downloads']:product['actualDownloads'].append({**item,'file':folder+'/'+item['file'],'viewport':size})
   for key in ['firstFailures','recovery','errors']:
    for item in run[key]:product['browserErrors' if key=='errors' else key].append({'source':folder+'/observed.json','detail':item})
  if suffix=='01':
   vd=get('visual',a,size)
   for item in vd['downloads']:product['actualDownloads'].append({**item,'file':loc('visual',a,size,item['file']),'viewport':size,'phase':'visual'})
  product['viewport'].append({'configured':w['configured'],'sender':s['00-supplied']['viewport'],'receiver':s['08-received']['viewport'],'finished':s['12-workspace']['viewport'],'share':share['states']['01-before']['viewport']})
  product['majorDataLoss']['evidence'].append(parsed)
  def add(i,ok,actual,*refs):
   e=[str(x) for x in refs];checks[i-1]['byViewport'].append({'viewport':size,'status':passed(ok),'actual':actual,'evidence':e});checks[i-1]['evidence'].extend(e)
  def wf(k):return loc('work',a,size,k+'.png')
  def hf(k):return hostfolder+'/'+a+'/'+size+'/'+k+'.png'
  def of(k):return loc('output',a,size,k+'.png')
  def sf(k):return loc('share',a,size,k+'.png')
  log=loc('work',a,size)
  orig=states['01-original']['dot'];typed=states['02-typed']['dot']
  hs=[len(states[k]['dot']) for k in ['01-original','02-typed','03-undo','04-redo','05-restored']]
  e8=states['10-emacs-end'];e9=states['11-emacs-line-start']
  host_ok=not host['missing'] and len(host['notices'])==7 and host['aceCount']==380 and orig==uphost['dot'] and typed=='// native undo\n'+orig and states['03-undo']['dot']==states['05-restored']['dot']==orig and states['04-redo']['dot']==typed and states['07-find']['selection']=='cluster_1' and e8.get('handler')=='ace/keyboard/emacs' and e8['cursor']['column']==11 and e9['cursor']['column']==0 and states['12-emacs-typed']['dot'].startswith('// mode test\n')
  add(1,host_ok,{'sourceLengths':hs,'searchSelection':states['07-find']['selection'],'keyboard':e8['handler'],'cursor':[e8['cursor'],e9['cursor']],'modules':host['aceCount'],'notices':len(host['notices'])},path+'host.json',hostfolder+'/'+a+'/'+size+'/observed.json',hf('07-find'),hf('08-settings'),hf('12-emacs-typed'))
  first,last=list(r['svg'].values())
  add(2,s['02-ace']['dot']==dot and s['02-undo']['dot']==orig and s['02-redo']['dot']==dot and verified_svg(first),{'originalNodeCount':len(s['01-original']['nodeIds']),'DOTCharacters':len(s['02-ace']['dot']),'nodes':first['nodes'],'edges':first['edges'],'undoToOriginal':s['02-undo']['dot']==orig},log,wf('02-ace'),wf('02-graph'),wf('02-undo'),first['file'],first['rendered'],parsed)
  sel=s['03-east'];incoming=sel['incoming'].splitlines();outgoing=sel['outgoing'].splitlines()
  add(3,sel.get('selected')=='east' and [v for v in incoming if v in nodes]==['start','archive'] and [v for v in outgoing if v in nodes]==['archive','north'],{'active':sel.get('selected'),'incoming':incoming,'outgoing':outgoing},log,wf('03-east'))
  add(4,first['text']['east']==first['text']['west']=='Review' and selected(s['04-first']) and selected(s['04-west-blank'],'west','') and selected(s['04-reselect-west'],'west',west) and selected(s['04-reselect-east']),{'titleLabels':[first['text'][k] for k in ('east','west')],'westOnFirstSelection':s['04-west-blank']['note'],'east':s['04-reselect-east']['note'],'west':s['04-reselect-west']['note']},wf('04-west-blank'),wf('04-reselect-west'),wf('04-reselect-east'),log)
  add(5,all(selected(s[k]) for k in ['05-changed-source','05-rerendered','05-undo','05-back','05-reselect-east']) and s['05-rerendered']['dot']=='// review position\n'+dot and s['05-undo']['dot']==dot and selected(s['05-reselect-west'],'west',west),{'sourceLengthAfterComment':len(s['05-rerendered']['dot']),'sourceLengthAfterUndo':len(s['05-undo']['dot']),'afterRender':s['05-rerendered']['note'],'afterUndo':s['05-back']['note']},wf('05-changed-source'),wf('05-rerendered'),wf('05-back'),wf('05-reselect-east'),log)
  layouts=eng['states']
  engine_results={k:[v['engine'],len(v['nodeIds']),len(v['edges']),v.get('selected'),v.get('note')] for k,v in layouts.items()}
  g=[s[k]['graphBounds'] for k in ['06-neato','06-zoom','06-pan','06-switch-returned','06-fit']]
  pan=[round(g[2][k]-g[1][k],2) for k in ['x','y']]
  drift=[round(g[3][k]-g[2][k],2) for k in ['x','y','width','height']]
  retained=g[1]['width']>g[0]['width'] and abs(pan[0])>20 and abs(pan[1])>5 and max(map(abs,drift))<1 and all(selected(s[k]) for k in ['06-neato','06-zoom','06-pan','06-switch-returned','06-fit','06-after-east'])
  formats=sorted(out['outputs']);all_formats=formats==['json','plain','png','ps','raw','svg','xdot'] and out['outputs']['raw']['raw'] and all(match_output(native[k]) for k in formats if k!='png') and selected(out['states']['04-east']) and selected(out['states']['04-west'],'west',west)
  engines_ok=sorted(layouts)==sorted(upe) and all(len(v['nodeIds'])==len(upe[k]['nodeIds']) and len(v['edges'])==len(upe[k]['edges']) and selected(v,'east','layout review') for k,v in layouts.items())
  add(6,retained and all_formats and engines_ok,{'widthBeforeAfterZoom':[round(b['width'],2) for b in g[:2]],'pan':pan,'afterToggleDeltaXYWH':drift,'engines':engine_results,'nativeFormats':formats,'rawVisibleCharacters':out['outputs']['raw']['rendered']},wf('06-zoom'),wf('06-pan'),wf('06-switch-returned'),log,loc('engines',a,size),loc('output',a,size),of('02-raw'),parsed,*[v['file'] for v in native.values()])
  add(7,load_file(f7) and s['07-other']['engine']=='dot' and selected(s['07-other'],'west',west) and start(s['07-reopened']) and selected(s['07-reopened']) and selected(s['07-check-west'],'west',west) and selected(s['07-check-east']),{'beforeOpen':[s['07-other']['selected'],s['07-other']['engine']],'opened':[s['07-reopened']['selected'],s['07-reopened']['engine']],'notes':f7['notes']},wf('07-other'),wf('07-reopened'),f7['file'],parsed,log)
  add(8,load_file(f8) and s['08-received']['tag']=='receiver' and start(s['08-received']) and selected(s['08-received']),{'nativeDOTKey':f8['key'],'actualDOTCharacters':len(f8['dot']),'notes':f8['notes'],'receiverFirstSelection':s['08-received']['selected'],'receiverEngine':s['08-received']['engine']},wf('08-received'),f8['file'],parsed,log)
  add(9,all(selected(s[k],'east',changed) for k in ['09-edited','09-redo','09-reselect-east','09-reopened','09-verified-east','09-exported']) and selected(s['09-undo']) and all(selected(s[k],'west',west) for k in ['09-reselect-west','09-verified-west']) and start(s['09-reopened']) and load_file(fe) and load_file(ff),{'typed':s['09-edited']['note'],'undo':s['09-undo']['note'],'redo':s['09-redo']['note'],'firstReopen':s['09-reopened']['note'],'finalNotes':ff['notes']},wf('09-edited'),wf('09-undo'),wf('09-redo'),wf('09-reopened'),wf('09-verified-west'),fe['file'],ff['file'],parsed,log)
  add(10,all(verified_svg(v) for v in [native['svg'],native['raw'],last]) and px['format']=='PNG' and px['visibleLabels']==7 and px['visibleArrows']==9,{'xmlTitles':native['svg']['nodes'],'edgeTitles':native['svg']['edges'],'nativePNG':px['size'],'visibleTextAreas':px['visibleLabels'],'visibleArrowheads':px['visibleArrows'],'SVG96dpi':native['svg']['librsvg96dpi']},native['svg']['file'],native['svg']['rendered'],native['png']['file'],last['file'],last['rendered'],'output-'+suffix+'/native-'+size+'.png','work-'+suffix+'/svg-'+size+'.png',parsed)
  u=r['share'];b=share['states']['01-before'];v=share['states']['05-link-receiver'];o=cross['states']['upstream-opens-original-url']
  add(11,start(b) and u['dotExact'] and u['engine']=='neato' and start(v) and start(o) and not share['blocked'] and 'copyShareURL' in calls and 'compressToEncodedURIComponent' in calls and ('share' in calls or 'reviewURL' in calls),{'blocked':len(share['blocked']),'path':u['path'],'urlCharacters':len(u['original']),'decodedDOTCharacters':len(u['dot']),'exactDOT':u['dotExact'],'senderEngine':b['engine'],'receiverEngine':v['engine'],'originalReceiverEngine':o['engine'],'originalReceiverViewport':o['viewport'],'desktopTrace':g11[a]},sf('01-before'),sf('02-share'),sf('05-link-receiver'),loc('share',a,size,'original-url.txt'),loc('share',a,size),loc('trace',a,sizes[0]),loc('cross',a,size),uproot,parsed)
  vp=s['08-received']['viewport'];keyboard=selected(tb['02-west-selected'],'west','') and selected(tb['04-west-written'],'west',west) and selected(tb['06-east-note']) and tb['06-east-note']['focus']=='note'
  add(12,keyboard and all(checks[k-1]['byViewport'][-1]['status']=='pass' for k in [3,4,5,6,8,9]) and s['12-ace-target']['selection']=='east -> north' and selected(s['12-workspace'],'east',changed) and start(s['12-workspace']) and [vp['innerWidth'],vp['innerHeight']]==w['configured'] and vp['visualViewport']['scale']==1,{'interaction':'mouse + keyboard' if size==sizes[0] else 'touch + text input','lastAceSelection':s['12-ace-target']['selection'],'engine':s['12-workspace']['engine'],'id':s['12-workspace']['selected'],'note':s['12-workspace']['note'],'viewport':vp},wf('12-ace-target'),wf('12-workspace'),log,loc('tabs',a,sizes[0]),last['file'])
 for c in checks:
  c['status']=passed(all(v['status']=='pass' for v in c['byViewport']));c['evidence']=list(dict.fromkeys(c['evidence']))
 product['checks']=checks
 data['products'].append(product)
 print(a,len(product['actualDownloads']),[(c['id'],[v['viewport'] for v in c['byViewport'] if v['status']!='pass']) for c in checks if c['status']!='pass'])
save(dest,data)
