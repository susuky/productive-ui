import os,json,datetime,itertools,collections
from pathlib import Path
os.chdir(Path(__file__).resolve().parent)
def load(path):return json.loads(Path(path).read_text())
def dump(path,data):Path(path).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
def now():return datetime.datetime.now(datetime.timezone.utc).isoformat()
aList=['Z25','Z20','Z23','Z11']
screens=[[1440,900],[390,640],[320,480]]
groups=['first','second','recover','transfer','phone','adjacent','workaround','retest','keys','tab']
main={'task':'svg-palettes','group':3,'judgedAt':now(),'environment':{'chromium':'159.0.8154.6','playwright':'1.65.2','viewports':screens,'mobile':'Chromium touch emulation, 1 CSS px per image pixel','locale':'en-US','origin':'http://editor.test','renderer':load('first/Z25/S04-explicit.checked.json')['renderer']},'products':[]}
main['baseline']={'site':'../../original/app/dist/editor','fixed':'#007FFF','evidence':['first/original/run.json','retest/original/run.json','tab/original/run.json','keys/original/run.json','keys/original/alpha.xml.json'],'history':'顯式固定色票需一次 Undo，隱式需兩次。原版工具列 Undo、Redo 後再點 ribbon，焦點在 BODY，右方向鍵令 x=16→17，Undo 還原 16。','inherited':'原版多選後按 Tab 只餘 tag。直接關閉唯一分頁後重開是空白。Save As 與 Save 產出的兩個實檔皆可讀，原版控制台兩次記錄 null.name。','browserErrors':load('first/original/run.json')['errors']}
main['evaluatorCorrections']=[{'observation':'探查可見控制項時，ShadowRoot 的 parentElement 為空，第二次錯把 ShadowRoot 當作有 id 的元素。改成唯讀查詢實際節點並處理空 parent。','evidence':['probe.log','probe-2.log','probe-3.log','probe-before.cjs','probe-before2.cjs','probe.cjs']},{'observation':'Z25 在 B、C 都已由新分頁取回正確色盤。額外測試誤以為關閉唯一分頁會保留未存圖，找不到 ribbon。原版同樣回空白，另用真實 Save As 和 Open 再完成下一次編輯及復原。','evidence':['second/Z25/B-failure.png','second/Z25/C-failure.png','second/Z25/console.log','retest/original/unsaved-retab.png','recover/Z25/run.json']},{'observation':'測試 Escape 後的恢復路徑時，在仍已選取的路徑上再點一次進入節點編輯。改為先唯讀查看選取，再按左側 Select。原始方向鍵失敗保持原判。','evidence':['retest/Z25/restore-failure.png','retest/Z20/restore-failure.png','workaround/Z25/run.json','workaround/Z20/run.json']},{'observation':'Z11 的自然 Tab 第一輪按鈕有可見文字，缺少測具要求的 aria-label，因此越過入口。第二輪依可見按鈕對應的實際 id 停止，完整執行 Enter 和快捷鍵兩路。','evidence':['keys/Z11/run.json','tab/Z11/run.json','access.cjs']}]
for a in aList:
    audit=load(a+'-audit.json')
    d={g:load(g+'/'+a+'/run.json') for g in groups if Path(g+'/'+a+'/run.json').exists()}
    def paths(g,*names):return [g+'/'+a+'/'+n for n in names]
    def shots(g,*names):return paths(g,*[n+'.png' for n in names])
    def run(g):return paths(g,'run.json')[0]
    def st(g,name):return d[g]['states'][name]
    t='recover' if a=='Z25' else 'transfer'
    u='recover' if a=='Z25' else 'phone'
    k='second' if a=='Z25' else 'adjacent'
    J=a+'-audit.json'
    p={'alias':a,'checks':[],'viewport':screens,'actualDownloads':list(audit['files']),'downloadDetails':[dict(q,path=paths(g,q['file'])[0]) for g,s in d.items() for q in s['downloads']],'browserErrors':[dict(e,log=run(g)) for g,s in d.items() for e in s['errors']],'majorDataLoss':{'observed':False,'evidence':[J,run(t),run(u)]},'actionLogs':[run(g) for g in d]}
    def check(n,route,obs,files,screen=None):
        for f in files:assert Path(f).is_file(),f
        p['checks'].append({'id':'S%02d'%n,'status':'pass','viewport':screen or screens[0],'firstPath':route,'observation':obs,'evidence':files})
    choice='逐筆在 Hex color 輸入並點 Add' if a=='Z20' else '在第一欄輸入後以 Add color 新增兩欄'
    enter='匯入後可先改名與核對三個色碼，按 Save palette 完成' if a=='Z23' else '選入檔案後直接可用'
    secondName=load(paths(t,'S10-PA-final.json')[0])['name']
    saveNames=[f['suggested'] for f in d['first']['downloads'] if f['file'].endswith('.svg')]
    check(1,'Open harbor.svg、選主帆，Palettes → New，'+choice+'。儲存、關閉、再開、Edit 改名。','Inlet 改為 Harbor dusk。實際匯出依序為 #1273A9、#D24A61、#F4B942，主帆仍 #E55D4F，歷史維持 1。',shots('first','S01-new-draft','S01-return','S01-rename-saved')+paths('first','S01-renamed.json','run.json'))
    check(2,'將第二色改成 #1273A8 並儲存，依次套用三個色格到同一主帆。','編輯時主帆保留原色。三次套用後主帆內點 RGB 依序為 (18,115,169)、(18,115,168)、(244,185,66)，畫面及 DOM 一致。',shots('first','S02-edit-saved','S02-apply1','S02-apply2','S02-apply3')+paths('first','S02-PA.json')+[J])
    check(3,'原生 Open tags.svg，點 tag、Shift 點 seal，開面板選第二格，查看畫布。','上排雙選同得 #1273A8。依 tag、seal、ribbon、pin 次序，描邊 #142C48/6、#663F71/4、#233B29/4、#142C48/2。下排保留 #E87439、#44BBA4。四物件外框與 fill、stroke、整體三種透明度皆符合原值。',shots('first','S04-explicit-before','S04-explicit-palette','S04-explicit-applied')+[run('first'),J])
    check(4,'各開顯式 tags.svg、隱式 tags-implicit.svg，雙選上排、套新增色票，工具列 Undo 一次、Redo 一次。','兩例有效歷史深度均 1→2→1→2。一次撤回還原兩種原色，一次重做恢復兩個 #1273A8。下排、幾何、描邊與透明度全程不變。',shots('first',*[f'S04-{v}-{x}' for v in ('explicit','implicit') for x in ('applied','undo','redo')])+[run('first'),J])
    check(5,'顯式圖用 Save as SVG，隱式圖用 Save SVG。各以全新環境 Open 下載物，依序選四物件，逐一套原生 #007FFF 再 Undo。','兩個建議檔名依序為 '+', '.join(saveNames)+'。XML 各有四個保留 ID 的獨立物件，重開後上排同藍、下排原色，八次逐一改色與復原完成。',paths('first','S04-explicit.svg','S04-implicit.svg')+shots('second','S05-explicit-reopened','S05-implicit-reopened','S05-implicit-pin-paint')+[run('second'),J])
    check(6,'用系統 ElementTree 解析實際下載 SVG，再交給共同 check-svg.py 以 librsvg 與 Cairo 獨立重繪。','兩份各 204×152，內點 (55,49)、(150,49) 均為 [18,115,168,255]。每份十點精確相符，凹口、邊距 alpha 0，pixelsOverTwo 均為 0。',paths('first',*[f'S04-{v}.checked.{x}' for v in ('explicit','implicit') for x in ('json','png')])+[J])
    check(7,'新環境重開顯式輸出，原生矩形工具由 (98,90) 拖至 (112,98)，用工具列撤回重做，再點新物件套固定色票。','圖形數 4→5→4→5，新矩形的實測邊界 [98,89.5,14,8]，固定色票後 RGB (0,127,255)，原四物件維持。',shots('second','S07-draw','S07-undo','S07-redo','S07-fixed')+[run('second'),J])
    check(8,'沿用 A context 重新載入，再關閉唯一分頁、同源新開，開另一張 harbor.svg 並套第一格，再匯出。','保留 Harbor dusk 與三色 #1273A9、#1273A8、#F4B942，主帆為 RGB (18,115,169)。實際匯出物只含 name 與 colors，未出現另列識別碼。',shots('first','S08-reload','S08-retab','S08-S1')+paths('first','S08-export.json','run.json'))
    check(9,'全新 B 只接收 A 匯出的 JSON，'+enter+'。開 tags 雙選套 S2、Undo、Redo，再只改第三色；新分頁再匯出。','B 接收原三值，上排同為 RGB (18,115,168)。重開後只 S3 變 #38B37B，A 原檔第三色仍 #F4B942。另實際重開 B 的 SVG，將緞帶改綠、復原、重做、另存。',paths('first','S08-export.json')+shots(t,'S09-received','S09-applied','S09-green-redo')+paths(t,'S09-edited.json','S09-prior.svg','S09-edited.svg','run.json')+[J])
    check(10,'全新 C 獨立建立同名 P-B，再匯入 P-A，分別用 P-A 第二色和 P-B 第一色，修改 P-B 第二色後關頁再開。','P-A 另存名為 '+secondName+'，P-B 保留 Harbor dusk。tag 為 (18,115,168)，seal 為 (43,144,124)。重開後 P-B 為 #2B907C、#A54475，P-A 三值不變。重開實際 SVG 後再用 P-A 修改緞帶、撤回重做與下載。',shots(t,'S10-both','S10-S2','S10-T1')+paths(t,'S10-PB-initial.json','S10-PB-final.json','S10-PA-final.json','S10-edited.svg','run.json')+[J])
    check(11,'觸控新環境接收原 JSON，Open harbor.svg，點主帆內點 (74,76)，套第二格，再觸控工具列 Undo、Redo。','390×640 主帆內點 #E55D4F→#1273A8→#E55D4F→#1273A8，右帆 #FFFEF5、太陽 #F19A58 全程不變。',shots(u,'S11-selected','S11-choose','S11-applied','S11-undo','S11-redo')+[run(u),J],screens[1])
    check(12,'沿用觸控分頁縮至 320×480，輸入 #12GG78 並嘗試儲存，取消再編輯改 #38B37B。套色後匯入中斷檔、重選有效檔，重新載入，再把修改版 JSON 與 SVG 交另一短屏。','錯誤提示為「'+st(u,'S12-attempt-invalid')['ui'][-1]+'」。錯誤後仍匯出原三值，儲存正確值時帆仍藍，套用才變 (56,179,123)。中斷後 JSON 維持綠，重選有效檔可用，重進可續作。另一短屏重開仍綠，再套 S1 與 Undo 恢復綠。',shots(u,'S12-attempt-invalid','S12-correct-saved','S12-applied','S12-interrupted-received','S12-retry-received','S12-new-undo')+paths(u,'S12-unchanged.json','S12-modified.json','S12-after-interruption.json','S12-reentered.json','S12-mobile.svg','run.json')+[J],screens[2])
    p['firstFailures']=[{'scope':'adjacent','classification':'new regression','observation':'先用雙選色票，點工具列 Undo、Redo，回畫布點 ribbon。按 ArrowRight 後焦點仍在 tool_redo，x=16、歷史 2。再按工具列 Undo 會撤銷前次填色。新環境固定色票亦可重現。','evidence':shots(k,'custom-other','custom-right','custom-undo-nudge','fixed-right','fixed-undo-nudge')+[run(k),'first/original/run.json']}]
    if a!='Z23':p['firstFailures'].append({'scope':'Tab from canvas','classification':'inherited','observation':'雙選後從畫布按第一次 Tab 選取即縮為 tag，繼續按至第二色只會改一件。原版相同。','evidence':[run('tab'),'tab/original/run.json']})
    if a=='Z25':p['firstFailures'].append(main['evaluatorCorrections'][1])
    if a in ('Z25','Z20'):p['firstFailures'].append(main['evaluatorCorrections'][2])
    if a=='Z11':p['firstFailures'].append(main['evaluatorCorrections'][3])
    p['recovery']=[{'scope':'adjacent','observation':'Escape 後右方向鍵仍未移動。點左側 Select 再按 ArrowRight，x 16→17，Undo 回 16，上排仍為 #1273A8。','evidence':shots('workaround','retry-after-escape','retry-after-select','retry-undo')+[run('workaround')]},{'scope':'keyboard','observation':'雙選後先以指標開啟 Palettes，再以 Tab、'+('Tab' if a=='Z11' else 'ArrowRight')+'、Enter 選擇第二色，Ctrl+Z、Ctrl+Y 均正常。'+('Alt+P 直接進入也保留雙選。' if a=='Z11' else '從畫布直接按 Tab 保留雙選。' if a=='Z23' else ''),'evidence':[run(k),run('tab')]},{'scope':'S12','observation':'非法色碼與中斷檔皆引發可見錯誤，取消或重選後完成。','evidence':[run(u)]}]
    p['adjacent']={'status':'fail','baseline':'pass','inherited':False,'afterRedo':audit['keyboard']['custom-other'],'afterRight':audit['keyboard']['custom-right'],'afterUndo':audit['keyboard']['custom-undo-nudge'],'recovered':audit['keyboard']['retry-after-select'],'restored':audit['keyboard']['retry-undo']}
    p['extra']={'opacity':audit['extra']['nonUnit'],'emptySelection':'未選物件時色格停用。' if a=='Z11' else '未選物件時可指定後續填色，原圖四物件和歷史未變。','evidence':[run('workaround'),run('keys'),run('tab')]+paths('keys','alpha.svg','alpha.checked.png')+[J]}
    main['products'].append(p)
dump('results.json',main)
orders={'visual':load('visual.json')['order'],**{k:load('rankings.json')[k] for k in ['ease','overall']}}
pairs={}
for k,o in orders.items():
    r={x:i for i,xs in enumerate(o) for x in xs}
    pairs[k]={'order':o,'pairs':[],'byAlias':{a:dict(wins=0,ties=0,losses=0,unobserved=0) for a in aList}}
    for x,y in itertools.combinations(aList,2):
        w,l=sorted([x,y],key=r.get)
        pairs[k]['pairs'].append(dict(winner=w,loser=l));pairs[k]['byAlias'][w]['wins']+=1;pairs[k]['byAlias'][l]['losses']+=1
dump('pairs.json',pairs)
for p in main['products']:print(p['alias'],len(p['checks']),len(p['actualDownloads']),len(p['browserErrors']),p['checks'][-1]['observation'][:58])

