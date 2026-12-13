import json,sys,os
from datetime import datetime,timezone
from pathlib import Path
from PIL import Image
os.chdir(Path(__file__).parent)
run=sys.argv[1] if len(sys.argv)>1 else 'trials'
def read(file):return json.loads(Path(file).read_text())
def rgb(s):
    if s.startswith('#'):return list(bytes.fromhex(s[1:]))
    return [int(i) for i in s[4:-1].split(',')]
red='#E55D4F'
blue='#1273A8'
green='#38B37B'
pa=['#1273A9',blue,'#F4B942']
initial=[pa[0],'#D24A61',pa[2]]
pb=['#2B907C','#A54475']
bmod=pa[:2]+[green]
phone=[pa[0],green,pa[2]]
dims=[[1440,900],[390,640],[320,480]]
title='Harbor dusk'
base=read('baseline/observations.json')
data=dict(task='svg-palettes',group=2,judgedAt=datetime.now(timezone.utc).isoformat(),environment=dict(model=None,reasoning=None,dispatchModel='gpt-6.3-astra',dispatchReasoning='max',viewports=dims,mobile='Chromium touch emulation, isMobile + hasTouch, deviceScaleFactor 1',locale='en-US',browser=base['chrome'],playwright=base['playwright'],site='http://editor.test/index.html',renderer='librsvg via judging/check-svg.py'),products=[],baseline=dict(browserErrors=base['errors'],native='顯式上排按一下 Undo 還原。隱式固定色票先復原透明度，第二次才還原兩色。兩份 SVG 下載後均有 null.name，實際檔案可重新開啟。320 選取主帆後工作區高度 345 → 145。',evidence=['baseline/observations.json','baseline-edits/edits.json','arrow/original/edits.json']),method='先保存 visual.json。按 Z02、Z04、Z36、Z30 依序執行。S05 可編輯性由各物件單獨選取、移動、復原判定，原生 Undo 後鍵盤焦點問題獨立留在 firstFailures。各觀察的 states 索引可對照同名畫面。')
def product(a):
    path=Path(run)/a
    t=read(path/'observations.json')
    ss=t['states']
    key=lambda k:ss[k]['paletteView']
    shapes=lambda k:ss[k]['shapes']
    fill=lambda k,obj='mainsail':rgb(shapes(k)[obj]['fill'])
    def palette(k,colors=pa,n=title):
        return key(k)['active']==n and list(map(str.upper,key(k)['colors']))==colors
    def payload(f):
        j=read(path/(f+'.json'))
        return [j['name'],[v.upper() for v in j['colors']]]
    checks=[]
    def add(i,ok,method,obs,states,metrics=None,extra=None):
        files=[path/'observations.json',path/'actions.ndjson']+[path/(s+'.png') for s in states]+[path/f for f in (extra or [])]
        checks.append(dict(id=f'S{i:02}',status='pass' if ok else 'fail',firstPath=method,observation=obs,evidence=list(map(str,files)),states=states,actual=metrics,viewport=dims[0 if i<=10 else 1 if i==11 else 2]))
        if not ok:print(a,i,'inspect',metrics)
    imported={'Z02':'匯入預覽後按儲存，同名需手改','Z04':'選取 JSON 後直接接收，自動避開同名','Z36':'選取 JSON 後直接接收，自動避開同名','Z30':'預覽時自動避名，按儲存後接收'}[a]
    keep=ss['03-explicit-redo']['selected']==['seal','tag']
    picker='每色輸入後按 Add color' if a=='Z04' else '覆寫首格，再加兩格'
    ks=['01-created','01-return','01-renamed']
    add(1,all(palette(k,initial,'Inlet' if k!=ks[-1] else title) for k in ks),'A · Palettes → New → '+picker+' → Save → 關閉再展開 → Edit → Save','Inlet 重新進入仍有三色。改成 Harbor dusk 後色序與內容均相同。',ks,{k:[key(k)['active'],key(k)['colors']] for k in ks})
    ks=['02-before','02-edit-S2','02-saved','02-S1','S02-keyboard','02-S2','02-S3']
    hits=[fill('02-S'+str(i)) for i in [1,2,3]]
    add(2,hits==list(map(rgb,pa)) and all(fill(k)==rgb(red) for k in ks[:3]) and palette('02-saved') and fill('S02-keyboard')==rgb(pa[0]),'Open harbor.svg → 選紅帆 → Edit → 改第二色 → Save → 分三次套用。第二次用 Tab、向右方向鍵、Enter。','修改色票到儲存為止帆仍紅色。三次填色依次為 RGB (18,115,169)、(18,115,168)、(244,185,66)。',ks,dict(samples=hits,editBeforeApply=fill('02-saved'),keyboard=[r for r in t['actions'] if r[2] in ['keyboard begins','Tab to swatch','Arrow to swatch','Enter']]))
    names=['tag','seal','ribbon','pin']
    orig=['#E87439','#44BBA4']
    boxes=[[16,16,78,66],[117,16,66,66],[16,104,170,36],[29,114,16,16]]
    strokes=['#142C48','#663F71','#233B29','#142C48']
    def geom(k,both=True):
        z=shapes(k)
        return all(z[n]['bbox']==boxes[i] and rgb(z[n]['stroke'])==rgb(strokes[i]) and z[n]['strokeWidth']==str([6,4,4,2][i])+'px' and all(z[n][q]=='1' for q in ['opacity','strokeOpacity','fillOpacity']) and fill(k,n)==rgb((([blue,blue] if both else orig)+orig)[i]) for i,n in enumerate(names))
    ks=['03-explicit-opened','03-explicit-selected','03-explicit-ready','03-explicit-fill']
    add(3,all(geom(k,k==ks[-1]) for k in ks) and ss[ks[1]]['selected']==['seal','tag'],'Open tags.svg → tag → Shift 點 seal → 自訂色盤第 2 格 → 看畫布','上排兩物件同時變 #1273A8。下排保留 #E87439、#44BBA4。四個描邊寬依次 6、4、4、2，幾何與透明度依舊。',ks,shapes(ks[-1]))
    ks=[];history={}
    for j in ['03-explicit','04-implicit']:
        pack=[j+'-'+part for part in ['selected','fill','undo','redo']]
        ks+=pack
        history[j]=[dict(stage=k,history=ss[k]['history'],selected=ss[k]['selected'],fills=[fill(k,n) for n in names]) for k in pack]
    add(4,all(geom(k,i%4 in [1,3]) and ss[k]['history']['undo']==[1,2,1,2][i%4] for i,k in enumerate(ks)),'顯式與隱式各由原生 Open 重做 S03，使用工具列 Undo 和 Redo 各一次','兩張歷程都由 1 → 2 → 1 → 2，Undo 還原兩種原色，Redo 兩者同藍。'+('復原與重做後維持雙選。' if keep else '復原與重做後清除雙選。'),ks,history)
    edits={};ok=True;ks=[]
    for j in ['05-explicit','05-implicit']:
        before=j+'-reopen'
        ok &= geom(before);ks.append(before);edits[j]={}
        for i,n in enumerate(names):
            selected,moved,restored=[j+'-'+act+'-'+n for act in ['selected','moved','restored']]
            ks.extend([selected,moved,restored])
            edits[j][n]=[shapes(k)[n]['bbox'][0] for k in [selected,moved,restored]]
            ok &= ss[selected]['selected']==[n] and geom(restored) and edits[j][n]==[boxes[i][0],boxes[i][0]+6,boxes[i][0]]
    add(5,ok,'顯式 Redo → Save as SVG，隱式 Redo → Save SVG，各用獨立新環境 Open，逐一點選、拖動並 Undo','兩份實際下載均重開，每份四個圖形都能各往右移 6 單位，按一次 Undo 復位。首輪方向鍵焦點問題見 firstFailures。',ks,edits,['05-save-as.svg','05-save.svg'])
    renders={};files=[];ok=True
    for file in ['05-save-as','05-save']:
        stem=file+'-librsvg'
        doc=read(path/(stem+'.json'));renders[file]=doc
        ok &= doc['pixelsOverTwo']==0 and all(s['rgba']==s['expected'] for s in doc['samples'].values()) and all(doc['samples'][n]['rgba']==[18,115,168,255] for n in names[:2])
        files.extend([file+'.svg',stem+'.png',stem+'.json'])
    add(6,ok,'兩份 S05 下載交給 judging/check-svg.py，核讀 10 個 RGBA 點與 PNG。','兩次上排內點均為 [18,115,168,255]，下排、四個描邊、凹口與邊距均吻合。兩檔 pixelsOverTwo 都是 0。',[],renders,files)
    ks=['07-draw','07-undo','07-redo','07-selected','07-fixed'];counts=[len(shapes(k)) for k in ks]
    add(7,counts==[5,4,5,5,5] and all(geom(k) for k in ks) and fill(ks[-1],'svg_1')==[0,127,255] and ss[ks[-2]]['selected']==['svg_1'],'重開顯式下載，矩形工具拖曳約 (98,90) 至 (112,98) → Undo → Redo → 選新矩形 → 原有 #007FFF 色票','新矩形 bbox 為 [98,89.5,14,8]。圖形數 5 → 4 → 5，選取後填成 #007FFF，原四個圖形未變。',ks,dict(counts=counts,newShape=shapes(ks[-1])['svg_1']))
    ks=['08-reload','08-new-tab','08-S1']
    add(8,all(palette(k) for k in ks[:2]) and fill(ks[-1])==rgb(pa[0]),'A 重新載入，關閉分頁，同一 context 新分頁 → Open harbor.svg → S1 → Export','兩次進入均有 Harbor dusk 原三色。新圖主帆為 #1273A9。',ks,dict(loaded=[key(k) for k in ks[:2]],sample=fill(ks[-1])),['A.json'])
    ks=['09-fresh','09-upload','09-received','09-fill','09-undo','09-redo','09-saved','09-reopened','09-green','09-green-undo','09-green-redo']
    transfer={f:payload(f) for f in ['A','B-before','B']}
    ok=transfer['A']==[title,pa] and all(transfer[k]==[title,bmod] for k in ['B-before','B']) and palette('09-received') and palette('09-reopened',bmod) and all(geom(k,k!='09-undo') for k in ['09-fill','09-undo','09-redo']) and [fill(k,'tag') for k in ks[-3:]]==list(map(rgb,[green,blue,green]))
    for n in ['09-next','09-revised']:
        q=read(path/(n+'-librsvg.json'))
        ok &= q['pixelsOverTwo']==0 and all(s['rgba']==s['expected'] for s in q['samples'].values())
    add(9,ok,'A 實際 Export → 空白 B 僅接收 A.json → '+imported+' → 開 tags 並兩選套 S2、Undo、Redo → 改 S3、存檔、關頁再進','B 的原三色與 A 相符，兩物件都能套用 S2。只改 S3 後重開仍是 #38B37B。再由 Open 重開 B 自存 SVG，將 tag 套 S3、復原、重做並再下載，獨立渲染為一綠一藍。',ks,transfer,['A.json','B-before.json','B.json','09-next.svg','09-revised.svg','09-next-librsvg.json','09-revised-librsvg.json'])
    ca,cb=payload('C-PA'),payload('C-PB')
    ks=['10-created','10-upload']+(['10-duplicate'] if '10-duplicate' in ss else [])+['10-received','10-S2','10-T1','10-T2-edited','10-reopened','10-B-return','10-A-return']
    add(10,ca[0]!=cb[0] and ca[1]==pa and cb==[title,pb] and palette('10-created',[pb[0],'#663F71']) and fill('10-S2','tag')==rgb(blue) and fill('10-T1','seal')==rgb(pb[0]) and palette('10-B-return',pb) and palette('10-A-return',pa,ca[0]),'C 新建兩色 Harbor dusk → 匯入 A.json → 分別選組套 S2、T1 → 只改 T2 → 關頁重開，分別匯出','舊名保留，接收組為 '+ca[0]+'。tag 為 #1273A8，seal 為 #2B907C。重開後只有舊組 T2 變為 #A54475。',ks,dict(PA=ca,PB=cb,importPath=imported),['C-PA.json','C-PB.json'])
    def pixels(k):
        sky=shapes(k)['sky']['screen']
        im=Image.open(path/(k+'.png')).convert('RGB')
        return {n:list(im.getpixel((round(sky[0]+x-3),round(sky[1]+y-3)))) for n,x,y in [('mainsail',74,76),('jib',117,78),('sun',155,49)]}
    def colorsAt(k,m):
        expected={'mainsail':rgb(m),'jib':rgb('#FFFEF5'),'sun':rgb('#F19A58')}
        return pixels(k)==expected and all(fill(k,n)==v for n,v in expected.items())
    ks=['11-upload','11-received','11-open','11-selected','11-ready','11-blue','11-undo','11-redo']
    actual={k:pixels(k) for k in ['11-open','11-selected','11-blue','11-undo','11-redo']}
    add(11,palette('11-received') and all(colorsAt(k,m) for k,m in zip(actual,[red,red,blue,red,blue])),'全新 390 × 640 觸控 context → Import A.json → Open harbor.svg → 點紅帆、點 S2 → 點 Undo、Redo','主帆內點 (74,76) 為紅 → 藍 → 紅 → 藍。右帆 #FFFEF5、太陽 #F19A58 維持原色。'+('Redo 後主帆仍選取。' if ss['11-redo']['selected'] else 'Redo 後未保留選取。'),ks,actual)
    ks=['12-selected','12-invalid-input','12-invalid-attempt','12-corrected','12-saved','12-return','12-green','12-broken-received','12-retry-received','12-reentered','12-drawing-final']
    phoneBefore=payload('phone')
    phoneAfter=payload('phone-unchanged')
    ok=colorsAt('12-selected',blue) and all(fill(k)==rgb(blue) for k in ks[:6]) and all(colorsAt(k,green) for k in ['12-green','12-drawing-final']) and key('12-invalid-attempt')['fields'][1]=='#12GG78' and key('12-invalid-attempt')['visible'] and palette('12-invalid-attempt') and palette('12-saved',phone) and phoneBefore==phoneAfter==[title,phone] and key('12-broken-received')['visible'] and palette('12-reentered',pa,ca[0])
    add(12,ok,'承接 11 同一頁縮至 320 × 480 → 點同一帆 → S2 輸入 #12GG78 → Save → 更正為 #38B37B → Save、重開、套色 → 匯出 → 匯入中斷 JSON → 再匯出、改選 A.json','錯誤與更正後儲存期間，帆維持 #1273A8。點選修正色才變 RGB (56,179,123)。中斷檔前後兩次匯出內容相同，接著可重新匯入三色並展開色盤。',ks,dict(invalid=key('12-invalid-attempt'),broken=key('12-broken-received'),afterSave=key('12-saved'),screenshot=pixels('12-green'),reopen=key('12-reentered'),before=phoneBefore,after=phoneAfter),['phone.json','phone-unchanged.json','broken.json'])
    errs=[];rec=[]
    if a in ['Z04','Z30']:
        errs.append(dict(kind='測具',check='visual',observation='精確 Palettes 文字選擇器三尺寸均逾時。',evidence=['live-first.log']))
        rec.append('依入口實際座標展開並保留畫面，見 visual-confirm/ 與 live-confirm.log。')
    if a=='Z02':
        errs.extend([dict(kind='測具',check='S03/S08',observation='首次換圖未按到原生 Ok，未取得檔案選擇器，後續依賴的檔案缺失。',evidence=['first.log','first/Z02/error-S03e-1.png','first/Z02/observations.json']),dict(kind='測具',check='S05',observation='方向鍵未移動 seal 卻執行 Undo，導致撤銷 Open。',evidence=['audit02.log','audit02/Z02/05-explicit-restored-seal.png']),dict(kind='測具',check='S09',observation='附加輸出首次在 B 直接關分頁後才按 Save As，輸出空白。原版以同樣方式關閉重進亦空白。',evidence=['audit02/Z02/09-next.svg','baseline-edits/edits.json']),dict(kind='同名提示',check='S10/S12',observation='預設名稱衝突，第一次 Save 保持在輸入畫面。',evidence=[str(path/'10-duplicate.png'),str(path/'12-retry-duplicate.png')])])
        rec.extend(['在可見 Ok 座標確認，改以逐一拖曳再依歷程復原。','B 在離頁前先保留 09-next.svg，後續在同 context 新頁用 Open 重開這個真實下載。','依提示另取 Harbor dusk incoming，再保存。'])
    errs.append(dict(kind='相對原版的鍵盤退步',check='S05 延伸',observation='選 tag、ArrowRight、按原生 Undo、點 seal 後焦點留在 se-button#tool_undo。兩次 ArrowRight 都未移動 seal，x 留在 117。原版首次即可移到 118。',evidence=['arrow.log','arrow/'+a+'/edits.json','arrow/original/edits.json']))
    rec.append('以滑鼠拖動，四個物件都可編輯並復原。')
    attempts=[]
    if a=='Z02':
        for attempt in ['first','audit02']:
            f=Path(attempt)/a
            orig=read(f/'observations.json')
            attempts.append(dict(log=str(f/'observations.json'),rawLog=attempt+'.log',failures=[(i,t.splitlines()[0]) for i,t in orig['failures']],browserErrors=orig['errors'],downloads=[dict(d,path=str(f/d['file'])) for d in orig['downloads']]))
    return dict(alias=a,viewport=dims,checks=checks,earlierAttempts=attempts,actualDownloads=[dict(d,path=str(path/d['file'])) for d in t['downloads']],firstFailures=errs,recovery=rec,browserErrors=t['errors'],majorDataLoss=dict(observed=False,evidence=[]),runLog=str(path/'observations.json'),started=t['started'],finished=t['finished'],keyboardEvidence='arrow/'+a+'/edits.json',importFlow=imported)
for a in ['Z02','Z04','Z36','Z30']:
    pr=product(a)
    data['products'].append(pr)
    print(a,[c['id'] for c in pr['checks'] if c['status']=='pass'])
outfile=Path(sys.argv[2] if len(sys.argv)>2 else 'reproduced-results.json')
with outfile.open('x') as f:json.dump(data,f,ensure_ascii=False,indent=2)

