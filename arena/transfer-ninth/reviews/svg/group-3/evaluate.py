from readback import *
import copy
schema=get(Path('../../review-format.json'));checks=get(Path('../../judging/checks.json'))['checks']
template=schema['products'][0]
notes={'S01':'依指定工具建立 Desk，原生文字與原版參照逐欄相同。','S02':'關閉預覽後使用原生復原及重做，分別讀回去箭頭及原圖。','S03':'由可見複製按鈕取得原生文字，讀回作業系統剪貼簿。','S04':'在下載前打開 SVG，全圖與當次原生文字逐行比對。','S05':'原始下載檔於隔離工作階段直接開啟，檢查 XML、外部請求與可見內容。','S06':'以原生滑鼠跨文字拖選，Ctrl+C 後同時讀回原生選取和剪貼簿。','S07':'將同一份實體檔以 img 放入獨立空白文件，分別檢閱 280、800 CSS px 的可見線條及字元。','S08':'切換 basic、# hash，核對原生預覽、剪貼簿及 SVG 預覽。','S09':'於新工作階段讀回第二個檔案，再讀第一個檔案確認原有內容。','S10':'在框內另放 X7，提交、匯出、原生復原後再次匯出。','S11':'重新載入 Desk、切到 default 再回 Desk，對照 S08。','S12':'使用 Desk 作用列的 share，實際剪貼簿網址原樣交給全新工作階段。唯讀作品建副本後匯出，再於副本另加 X7。'}
def make(a,w,h):
 d=Path('functional')/a/f'{w}x{h}';r=get(d/'comparison-readback.json');o=get(d/'observed.json')
 base=Path('starter-receiver')/a/d.name
 actions=o['actions'];mobile=w!=1440
 result={}
 def outcome(id,passed,obs,paths,extras=[]):
    evidence=[str(d/s) for s in paths+['observed.json','comparison-readback.json']]+extras
    missing=[e for e in evidence if not Path(e).is_file()]
    if missing:print('missing',a,w,id,missing)
    v={'viewport':[w,h],'status':'passed' if passed else 'failed','observation':obs,'evidence':evidence}
    result[id]=v
 matches=r['nativeComparisons'];files=r['outputs']
 ok=lambda n:matches[n]['equalVisible']
 text=lambda n:(d/(n+'.txt')).read_text()
 fn=lambda n:Path(files[n]['file']).name
 rec=lambda n:get(d/n/'readback.json')
 def accept(n):return all(files[n]['matches'].values()) and files[n]['xmlRoot']=='{http://www.w3.org/2000/svg}svg' and not any(files[n][k]for k in ('xmlError','externalLinks','externalRequests','pageErrors'))
 def outputs(n):return [n+'-preview.json',n+'-preview.png',n+'/'+fn(n),n+'/readback.json',n+'/readback.png']
 first='S05-extended';second='S09-basic';ext='S03-extended';basic='S08-basic'
 shape='框底接上箭頭' if w==390 else '框底下留一空白行'
 outcome('S01',ok('S01-initial'),f'Desk 的原生 extended、none 為 11 行 × 20 格，A&B <C> 在第三行，{shape}。',['S01-drawing.png','S01-initial.txt'])
 passed=ok('S02-undo') and ok('S02-redo');p=['S02-undo.txt','S02-redo.txt'];extra=[]
 if passed:s=('輕觸 Undo 和 Redo' if mobile else '鍵盤 Ctrl+Z 與 Ctrl+Shift+Z')+f'，復原讀回 {matches["S02-undo"]["rows"]} 行，只有框和文字。重做回到 11 行。'
 else:
    s='關閉匯出後 Ctrl+Z，箭頭留在 11 行原文中。重做仍為原圖。選取工具點回空白畫布後，Ctrl+Z 去掉箭頭，Ctrl+Shift+Z 還原。原版同樣的鍵盤流程可直接復原。'
    p += [t for t in ['S02-select-undo.txt','S02-select-redo.txt','S02-keyboard-retry.png','S02-refocus.png','S02-first-undo.png','S02-select-undo.png'] if (d/t).exists()]
    extra=['control/original/1440x900/'+t for t in ['observed.json','S02-undo.txt','S02-redo.txt']]
 outcome('S02',passed,s,p,extra)
 outcome('S03',ok(ext) and text(ext)==text(ext+'-clipboard'),'複製的 230 個字元含 10 個換行符，連同行末空白逐字相同。',['S03-native.png',ext+'.txt',ext+'-clipboard.txt'])
 outcome('S04',files[first]['matches']['ui'],f'預覽顯示完整框、A&B <C> 和右向箭頭，{shape}。',[first+'-preview.json',first+'-preview.png','S12-fork-preview.png'],[f'visual/{a}/{d.name}/SV2.png'])
 f=files[first]
 outcome('S05',accept(first),f'{fn(first)} 為 {f["dimensions"][0]} × {f["dimensions"][1]}，XML 與獨立瀏覽器各讀回 11 行，字型內嵌，無外部資源請求。',outputs(first)[2:])
 sel=f['selection']
 outcome('S06',any(s['selected']=='A&B <C>' and s['clipboard']=='A&B <C>' for s in sel) and 'A&B <C>' in f['xmlRows'][2],('手機下載原檔移到 1440 × 900 桌面接收器，' if mobile else '桌面獨立開檔，')+'拖選的文字與 Ctrl+C 剪貼簿各為 A&B <C>。',[first+'/readback.json',first+'/selection-1.png',first+'/'+fn(first)])
 outcome('S07',[s['width'] for s in f['documents'] if s['loaded']]==[280,800] and accept(first),f'兩種寬度四角、垂直邊與標籤完整，{shape}，箭頭向右。',[first+'/document-'+q+'.'+t for q in ('280','800')for t in ('html','png')]+([first+'/document-'+q+'-desktop.png' for q in ('280','800')] if mobile else []))
 outcome('S08',ok(basic) and text(basic)==text(basic+'-clipboard') and files[second]['matches']['ui'],'11 行各有 # 和空格，轉角 +、水平線 -、箭頭 > 及標籤均逐欄相同。',[basic+'.txt',basic+'-clipboard.txt','S08-native.png','S11-desk-preview.png']+outputs(second)[:2],[f'visual/{a}/{d.name}/SV3.png'])
 outcome('S09',accept(second) and files[first]['sameAfterSecond'],'第二份 11 行 × 22 格皆符合本次文字預覽，重新開第一份仍是 extended、none。',outputs(second)[2:]+[first+'/after-second.json'])
 outcome('S10',all(ok(n)and accept(n)for n in ('S10-marked','S10-restored')) and text('S10-restored')==text(basic),'第五行出現 X7，原生文字、SVG 預覽及獨立開檔一致。復原後三者皆回到 S08。'+(''if mobile else '桌面先切到選取工具點回畫布，再按 Ctrl+Z。'),[x for n in ('S10-marked','S10-restored')for x in [n+'.txt']+outputs(n)])
 outcome('S11',ok('S11-reopened')and ok('S11-desk')and accept('S11-desk')and text('S11-desk')==text(basic),'重載及切換回 Desk 後仍為 basic、# hash。default 未帶入 Desk 圖，重回 Desk 的 SVG 逐欄相同。',['S11-reopened.txt','S11-default.png','S11-desk.txt']+outputs('S11-desk'))
 outcome('S12',r['share'].startswith(o['origin']+'/')and any(t[1:3]==['open',r['share']] for t in actions)and all(ok(t)for t in ('S12-received','S12-fork','S12-recipient-change'))and accept('S12-fork'),'獨立收件人預設 extended、none，唯讀與 fork 文字同 S03。副本獨立輸出同圖 SVG，再放 X7，原生預覽顯示新標記。',['S12-share.txt','S12-active.png','S12-readonly.png','S12-received.txt','S12-fork.txt','S12-recipient-change.txt','S12-recipient-change.png']+outputs('S12-fork'))
 return result

def costs(d):
    events=get(d/'observed.json')['actions']
    rounds=[]
    for name in ('S03-extended','S08-basic'):
        i=next(i for i,t in enumerate(events) if t[1:3]==['read preview',name]);j=next(j for j,t in enumerate(events) if j>i and t[1]=='download')
        seq=events[i:j+1];controls=[];seqkeys=[]
        for t in seq:
            if t[1]=='control':
                controls.append({'label':t[2].split('\n')[0],'tabs':0,'touches':0,'enter':0})
            if t[1]=='key' and controls:
                seqkeys.append(t[2])
                if t[2]=='Tab':controls[-1]['tabs']+=1
                if t[2]=='Enter':controls[-1]['enter']+=1
            if t[1]=='tap' and controls:controls[-1]['touches']+=1
        rounds.append({'from':name,'to':seq[-1][2],'steps':controls,'keys':dict(Counter(seqkeys)),'touches':sum(s['touches']for s in controls)})
    return rounds
def starter(a,w,h):
    d=Path('starter-receiver')/a/f'{w}x{h}';t=Path('functional')/a/d.name
    x=get(d/'observed.json')
    ref=Path('../../judging/smoke-4')/str(w)
    row={'alias':a,'viewport':[w,h],'actual':x['actualViewport'],'share':x['share'],'receiver':x['originalPath'],'directory':str(d),'sameFragment':x['share'].split('#',1)[1]==x['originalPath'].split('#',1)[1],'readback':{}}
    for name in ('received','fork','recipient-change'):
        raw=(d/(name+'.txt')).read_text()
        row['readback'][name]={'equalsOriginal':raw==(ref/(name+'.txt')).read_text(),'equalsProduct':raw==(t/('S12-'+name+'.txt')).read_text(),'lines':raw.split('\n')}
    return row
def assemble():
    results=copy.deepcopy(schema)
    results.update(group=3,savedAt=now(),actualModel=None,actualReasoning=None,actualTokens=None,costUSD=None,requestedModel=None,requestedReasoning=None)
    results['environment']={'entry':'http://127.0.0.1:40553/blind/svg/<alias>/index.html','actualOrder':aliases,'viewports':dims,'node':'24.15.0','playwright':'1.65.2','chromium':'159.0.8154.6','executablePath':'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','headless':True,'gpu':False,'locale':'en-US','deviceScaleFactor':1,'serviceWorkers':'block','bootWaitMs':3550,'desktop':'Tab 與 Enter 控制選單，Ctrl+Z 與 Ctrl+Shift+Z 復原重做，滑鼠操作畫布。','phones':'isMobile、hasTouch 開啟。tap、CDP 觸控拖曳八步、外接鍵盤。拖曳後等 1100 ms，切工具後至少等 370 ms。原生下拉選單觸控開啟後用 Home、方向鍵、Enter 選值。','download':'實際 download 事件及 suggestedFilename 分目錄保存。用相同視窗的新工作階段直接開檔，僅允許該 SVG 或其空白文件。逐行讀取 XML、瀏覽器可見文字及其字元位置。','selection':'三個尺寸的實際下載原檔另以乾淨桌面接收器 1440 × 900 原生拖選與 Ctrl+C，記錄 selection 和 clipboard。','embedded':'空白文件 img 指向同一檔案，各原視窗開啟 280、800 CSS px。手機檔另留桌面 1 倍檢視。','sharing':'使用作用中 Desk 的 share，原網址貼入同尺寸全新工作階段後 fork、輸出、加 X7。另把同一分享片段原樣附在原版根入口作補充測試。','reference':'../../judging/smoke-4/<width>/','evidence':'各尺寸的 observed.json 含原始時間、輸入、順序、等待和視窗。comparison-readback.json 含逐行可見字元、欄位與 XML 對照。','visualFirst':get(Path('visual.json'))['savedAt']}
    results['products']=[]
    extra=[];measurements={}
    for a in aliases:
        product=copy.deepcopy(template);product['alias']=a
        observations=[make(a,*dim)for dim in dims]
        product['firstFailures']=[];product['recovery']=[];measurements[a]={}
        for item in product['checks']:
            code=item['id'];details=[v[code]for v in observations];item['designatedViewportObservations']=details
            statuses=[v['status']for v in details]
            aggregate='failed' if 'failed'in statuses else 'passed' if all(s=='passed' for s in statuses)else 'unresolved'
            item['status']=aggregate
            item['observation']=notes[code]+('三個尺寸均通過。' if aggregate=='passed'else '桌面關閉匯出後直接 Ctrl+Z 未移除箭頭。先點回畫布可恢復，兩個手機尺寸通過。')
            item['evidence']=list(dict.fromkeys(f for v in details for f in v['evidence']))
            if aggregate=='failed':
                for v in details:
                    if v['status']=='failed':
                        product['firstFailures'].append({'id':code,**v})
                        product['recovery'].append({'id':code,'viewport':v['viewport'],'observation':'選取工具點空白畫布，再按 Ctrl+Z，文字預覽只剩框及標籤。重做後讀回原圖。首次未復原的結果保留。','evidence':v['evidence']})
        for w,h in dims:
            extra.append(starter(a,w,h));d=Path('functional')/a/f'{w}x{h}'
            measurements[a][str(w)]=costs(d)
        product['majorDataLoss']={'observed':False,'evidence':[]}
        product['supplementalStarterReceiver']=[str(Path('starter-receiver')/a/f'{w}x{h}'/'observed.json') for w,h in dims]
        results['products'].append(product)
    results['supplemental']={'originalDesktop':'control/original/1440x900/observed.json','starterReceiver':'starter-receiver/readback.json','interactionCounts':'operation-counts.json','unexpectedLossSequences':[]}
    put(Path('starter-receiver/readback.json'),extra)
    put(Path('operation-counts.json'),measurements)
    put(Path('results.json'),results)
if __name__=='__main__':assemble()

