"""依原定義的順序，彙整原生檔、可見控件及觸控路徑的結果。"""
from audit import *
from pathlib import Path
from collections import Counter

native=audit()
first={'V28':'390×844、320×568、390×640 可直接讀完整備註，320×480 顯示姓名、票號與第一行，點該列即見兩行。',
       'V19':'四個首屏都能讀到 C111 和姓名，備註顯示為圖示。點該列後兩行均在畫面內。',
       'V20':'390 寬兩種尺寸可見合併成一行的備註。320×568 露出姓名及 C111，320×480 首屏停在 C110，向上滑一次才看見目標。',
       'V21':'四個首屏均直接顯示 C111、姓名、單位、已報到和兩行備註，最短手機也沒有先滑動。'}
def logfile(d):
    return [json.loads(line) for line in (d/'actions.jsonl').read_text().splitlines()]
def files(d,*names):return [str(d/n) for n in names]
def data(d,tag):
    return read(d/(tag+'.ui.json'))
def rowtickets(d,tag):
    return [r['ticket'] for r in data(d,tag)['rows']]
def native_names(d,*tags):
    return [str(next(d.glob(t+'--*'))) for t in tags]
def current(d,tag):
    return data(d,tag)['current']
def verify(a):
    result=[]
    up=Path('core/upgrade')/a/desk
    d=Path('core/desktop')/a/desk
    orig=Path('core/original')/a/'original'/desk
    view=Path('round')/a/desk
    def add(n,actual,evidence,observations=None):
        problems=[]
        if observations:
            for label,got,want in observations:
                if got!=want:problems.append({'item':label,'actual':got,'expected':want})
        for f in evidence:
            if not Path(f).is_file():raise FileNotFoundError(f)
            if '--' in f:
                mismatches=native[f]['differences']
                if mismatches:problems.append({'file':f,'differences':mismatches})
        record={'number':n,'check':checks[n-1],'status':'failed' if problems else 'passed','actual':actual if not problems else json.dumps(problems,ensure_ascii=False),'evidence':evidence}
        if problems:record['differences']=problems
        result.append(record)
    original_note={'checkedIn':False,'notes':rec(source,'p011')['notes']}
    two_note={'checkedIn':True,'notes':two}
    add(1,'在首次載入前已將 evening.json 置入原鍵。開頁即見海岸開放日、下午、全部、空搜尋與 C111。備註讀值為「請保留靠走道座位\\n帶一位手語翻譯」。原生下載與輸入整份相等，14 人次序、p011、p012 的復原值均保留。',
        files(up,'01-existing.png','01-existing.ui.json','actions.jsonl')+native_names(up,'01-existing'),
        [('note',current(up,'01-existing'),original_note),('query',data(up,'01-existing')['searchValue'],'')])
    add(2,'新瀏覽器匯入後立即下載。獨立解析確認 checkin-desk/v1 整份物件與輸入相等，14 位、隱藏的 7 位上午來賓、篩選、選取及 undo.id=p012 都相符。',
        files(d,'02-received-first.png','02-work-choice.txt')+native_names(d,'02-work'))
    add(3,'按匯入紀錄的復原後，只有 p012 的 checkedIn 從 true 變成 false，備註仍為空，篩選保持下午／全部／空搜尋。再匯入並確認取代，重新下載與輸入完全一致。',
        files(d,'03-undo.png','03-confirm.png','03-received-first.png')+native_names(d,'03-undo','03-reset'))
    tags=['04-five','04-Jordan','04-hARboR','04-both']
    matches=[['C109','C110','C111','C113','C114'],['C109'],['C109'],['C102','C109']]
    add(4,'下午／未報到的可見票號為 C109、C110、C111、C113、C114，對應 p009、p010、p011、p013、p014。Jordan 與 hARboR 各只命中 C109。全部場次／全部搜尋 Jordan 得 C102、C109。原始 14 筆內容與順序不變。',
        files(d,*[t+ext for t in tags for ext in ['.png','.ui.json']])+native_names(d,'04-five','04-both'),
        [(t,rowtickets(d,t),e) for t,e in zip(tags,matches)]+[(t,data(d,t)['searchValue'],q) for t,q in zip(tags,['','Jordan','hARboR','Jordan'])])
    pairs=data(d,'05-both')['rows']
    add(5,'可見的兩列均為李佳怡。C103 顯示上午、台灣開放資料社群，C111 顯示下午、海岸公民研究社。用鍵盤開啟 C111 後選中 p011，讀回原來兩行。p003 無修改。',
        files(d,'05-both.png','05-both.ui.json','05-selected.png','05-selected.ui.json')+native_names(d,'05-selected'),
        [('tickets',rowtickets(d,'05-both'),['C103','C111']),('editor',current(d,'05-selected'),original_note)]+[(id,all(att[id][k] in r['text'] for k in ['name','organization','session','ticket']),True) for id,r in zip(['p003','p011'],pairs)])
    add(6,'下午／全部／空搜尋首次儲存後，只有 p011 變為 true、「已到場，2 人\\n請備字幕」。undo.id=p011 且記住原兩行。按復原後回到 false 及原文，再次儲存同值成功，接著可輸入 C109。五個尺寸的首次存檔畫面均保留。',
        files(d,'06-before.png','06-active.png','06-undo.png','06-again.png','07-search.png','actions.jsonl')+native_names(d,'06-active','06-undo','06-again')+native_names(view,'first-save')+[str(Path('round')/a/s/'active.png') for s in screens],
        [('before',current(d,'06-before'),original_note),('active',current(d,'06-active'),two_note),('undo',current(d,'06-undo'),original_note),('again',current(d,'06-again'),two_note)])
    add(7,'C109 開啟 p009，儲存 true 及「已領證件」。單步復原後 p009 為 false、空備註，p011 維持 true 和已改的兩行。查詢保留 C109、場次下午、狀態全部，undo=null。',
        files(d,'07-search.png','07-saved.png','07-undo.png','07-undo.ui.json')+native_names(d,'07-saved','07-undo'),
        [('query',data(d,'07-undo')['searchValue'],'C109'),('visible',rowtickets(d,'07-undo'),['C109'])])
    add(8,'清空搜尋並切至下午／已報到。獨立以 UTF-8、CSV 引號與換行規則解析，欄名及順序相符，僅 p008、p011、p012。三列各七欄逐值一致，p011 的換行保留在同一欄。完整活動仍有 14 人。',
        files(d,'08-present.png','08-present.ui.json')+native_names(d,'08-present','08-complete')+native_names(view,'present'),
        [('tickets',rowtickets(d,'08-present'),['C108','C111','C112'])])
    reopened=Path('reopen')/a/desk
    add(9,'選中 p011 後重新載入，另有關閉分頁後以同一瀏覽器重開的紀錄。兩者下載都保留 14 人、下午／全部／空搜尋、p011 的兩行與 p009 原值，undo=null。原版匯入、再下載、匯出 7 位下午來賓 CSV，接著開啟 C109、儲存並復原，均與預期一致。',
        files(d,'09-selected.png','09-reload.png','09-reload.ui.json')+native_names(d,'09-handoff')+files(reopened,'reopened.png')+native_names(reopened,'handoff')+files(orig,'received-first.png','09-original.png','09-original-next.png','09-original-undo.png','actions.jsonl')+native_names(orig,'09-original','09-original-list','09-original-next','09-original-undo'),
        [('reloaded',current(d,'09-reload'),two_note),('original',current(orig,'09-original'),two_note)])
    ev10=[];ev11=[];ev12=[];obs10=[];obs11=[];obs12=[]
    for s in phones:
        mobile=Path('core/phone')/a/s
        firsttry=Path('receive')/a/s
        ev10+=files(mobile,'received-first.png','10-editor.png','10-editor.ui.json','10-revised.png','actions.jsonl')+native_names(mobile,'10-revised')+files(firsttry,'received-first.png','received-editor.png','actions.jsonl')
        ev11+=files(mobile,'11-query.png','11-editor.png','11-saved.png','11-undo.png','actions.jsonl')+native_names(mobile,'11-saved','11-return')+native_names(firsttry,'return')
        acts=logfile(mobile)
        first_keys=[r['received'] for r in acts if r['action']=='first-key']
        opened=[r['ticket'] for r in acts if r['action']=='open']
        taps=[r for r in acts if r['action']=='tap']
        obs10+=[(s+' before',current(mobile,'10-editor'),two_note),(s+' first received',first_keys[0],'已'),(s+' opened',opened[0],'C111'),(s+' actual taps',all(t['pos']['on'] for t in taps),True)]
        obs11+=[(s+' before',current(mobile,'11-editor'),{'checkedIn':False,'notes':''}),(s+' query and note',first_keys[1:],['C','補']),(s+' opened',opened[1],'C114')]
        for destination in [a,'original']:
            back=Path('core/back')/a/s/destination/desk
            ev12+=files(back,'received-first.png','12-desk.ui.json','12-next.png','actions.jsonl')+native_names(back,'12-received','12-visible','12-next')
            obs12+=[(s+destination+' query',data(back,'12-desk')['searchValue'],'C114'),(s+destination+' next',current(back,'12-next'),{'checkedIn':True,'notes':'補發票卡'})]
    add(10,first[a]+'四款皆以觸控打開已報到的 p011，編輯器兩行讀值正確。第一次點入鍵入「已」即收到「已」，儲存「已到場，3 人\\n已備字幕」後，四份活動均只有該備註較交接檔改變，復原保留舊值。',ev10,obs10)
    add(11,'四款手機在搜尋和備註第一次輸入分別收到 C、補。搜尋 C114，儲存 p014 為 true、「補發票卡」再復原至 false、空字串。p011 保留三人及已備字幕，隱藏上午七人與其餘欄位不變。四份均停在 C114、p014，undo=null。',ev11,obs11)
    add(12,'四份手機回傳檔各匯入全新桌面與原版，共八次。再下載的 14 人、順序、所有未修改欄位、p011 新備註、下午／全部／C114、p014、undo=null 逐一相符。八份 CSV 都只含 p014 的七欄。八次再次開啟 C114 儲存報到和補發票卡，下載均為 true、undo.id=p014。',ev12,obs12)
    return result
if __name__=='__main__':
    products={}
    for a in aliases:
        results=verify(a)
        products[a]={'checks':results}
        print(a,Counter(t['status'] for t in results))
        for t in results:
            if t['status']!='passed':print(a,t['number'],t['actual'][:350])
    save('functions.json',{'group':3,'task':'checkin-desk','reviewer':read('visual-first.json')['reviewer'],'checkedAt':utc(),'tokens':None,'cost':None,'nativeEvidence':'native-comparisons.json','products':products})

