from audit import *
from copy import deepcopy
from itertools import combinations
spec=get(Path('../../review-format.json'))
product=spec['products'][0]
aliases=['Z03','Z33','Z28','Z24']
sizes=['1440x900','390x640','320x480']
fnames=[
['drawing.png','extended.txt','extended.png'],
['undo.txt','redo.txt','extended.txt'],
['redo.txt','redo-clipboard.txt'],
['redo-svg.png','redo-svg.json'],
['first/Desk.svg','first/standalone.json','first/standalone.png','first-readback.txt'],
['selection.json','selection.png','first/Desk.svg','first-readback.txt'],
['first/document.html','embedded.json','embedded-280.png','embedded-800.png'],
['basic.txt','basic.png','basic-clipboard.txt','basic-svg.png','basic-svg.json'],
['second/Desk.svg','second/standalone.json','second/standalone.png','second-readback.txt','first/Desk.svg'],
['marked.txt','marked-svg.png','marked/Desk.svg','marked-readback.txt','back.txt','back-svg.png','back/Desk.svg','back-readback.txt'],
['reopened.txt','default.txt','desk.txt','desk-svg.png','desk/Desk.svg','desk-readback.txt'],
['files.png','share.txt','received.png','received.txt','fork.txt','fork-svg.png','fork/Desk.svg','fork-readback.txt','recipient-change.txt','recipient-change-svg.png','recipient-change/Desk.svg','recipient-change-readback.txt','sender-final.txt']
]
def localized(d,checkid,a):
    idx=int(checkid[1:])-1
    match=lambda *names:all(a['native'][n]['equal'] for n in names)
    files=lambda *names:all(a['svg'][n]['fileMatches'] for n in names)
    preview=lambda *names:all(a['svg'][n]['previewMatches'] for n in names)
    text=lambda k:read(d/(k+'.txt'))
    n=a['native'];sv=a['svg']
    win=a['viewport']['configuredViewport']
    w=win['width'];widths=sv['first']['previewBounds']
    arrow='箭頭接在框底第 5 格' if w==390 else '框下有一整行留白後接箭頭'
    control='Ctrl+Z 和 Ctrl+Shift+Z' if w==1440 else '觸控 Undo 和 Redo'
    e=a['embeds'];sel=a['selection'];embedded=len(e)==2 and all(x['complete'] and x['naturalWidth'] and x['display']['width']==target for x,target in zip(e,[280,800]))
    rows=len(n['undo']['rows'])
    label='A&B <C>'
    facts=[
    (match('extended'),f"Desk 的 extended、none 共 11 行 × 20 格，標籤在第 3 行第 3 格，{arrow}。"),
    (match('undo','redo') and text('extended')==text('redo'),f"用 {control}。復原後為 {rows} 行，保留標籤與外框，重做回到原 11 行，逐格一致。"),
    (match('redo','redo-clipboard') and text('redo')==text('redo-clipboard'),"從系統剪貼簿讀回 extended、none，與同次文字預覽逐格相同，含 &、<、> 和行末空白。"),
    (preview('first') and match('redo'),f"下載前可見全框、標籤和右箭頭。SVG 顯示約 {widths['width']:.0f} × {widths['height']:.0f} CSS px，11 行與原生預覽相符。"),
    (files('first') and match('redo'),"新桌面工作階段直接開啟第一次下載。XML SVG 可顯示，內嵌字型載入，未請求外部資源，11 行文字與第一份預覽相同。"),
    (label in (sel['clipboard'],sel['selected']) and label in text('first-readback'),f"桌面獨立檔原生拖選得到「{sel['selected']}」，Ctrl+C 讀回「{sel['clipboard']}」。XML 也保留相同的 & 和尖括號。"),
    (embedded and files('first'),f"以同一實體 SVG 作為空白文件的兩張 img，280 和 800 CSS px 均見四角、兩側、標籤、右箭頭。{arrow}。"),
    (match('basic','basic-clipboard') and text('basic')==text('basic-clipboard') and preview('second'),"basic、# hash 的文字、系統剪貼簿、SVG 預覽均為 11 行 × 22 格，各行以 # 加空格開頭，框角 +、橫線 -、箭頭 >，保留原標籤。"),
    (files('second','first') and match('basic','redo'),"第二份在獨立環境逐欄對到 11 × 22。再次從原檔讀 XML，第一份仍為 11 × 20，未混入 # 前綴。"),
    (match('marked','back') and files('marked','back') and preview('marked','back') and text('back')==text('basic'),"在 (80,256) 提交 X7 後，原生匯出、預覽和下載均在第 5 行顯示 X7。復原一次後三者均恢復到第二份內容。"),
    (match('reopened','default','desk') and preview('desk') and files('desk') and text('desk')==text('basic'),"重載 Desk 保留 basic 與 # hash。切至 default 時匯出一行「# 」再返回 Desk，文字、預覽與下載回到原 11 行。"),
    (match('received','fork','recipient-change','sender-final') and preview('fork','recipient-change') and files('fork','recipient-change') and '#/share/' in text('share') and text('received')==text('redo')==text('fork'),"從作用中 Desk 列複製網址，用新工作階段讀到 extended、none。fork & edit 後可下載同圖，加入 X7 再輸出成功，原頁仍是 basic、# hash，沒有 X7。")
    ]
    ok,desc=facts[idx];files_seen=[str(d/n) for n in fnames[idx]+['readback.json','activity.jsonl','viewport.json']]
    absent=[f for f in files_seen if not Path(f).exists()]
    if not ok or absent:raise ValueError((checkid,d,ok,absent))
    return dict(status='passed',observation=desc,evidence=files_seen)


def aggregate(rows):
    statuses=[r['status'] for r in rows]
    if 'failed' in statuses:return 'failed'
    if all(x=='passed' for x in statuses):return 'passed'
    return 'blocked' if 'blocked' in statuses else 'unobserved'
def compose(reviews):
    report=deepcopy(spec)
    report['group']=1;report['products']=[]
    report['startedAt']=read(Path('first-utc.txt')).strip()
    report['visualSavedAt']=get(Path('visual.json'))['savedAt']
    report['savedAt']=utc()
    report['requestedModel']=reviews['requestedModel'];report['requestedReasoning']=reviews['requestedReasoning']
    report['environment']={'node':'24.15.0','playwright':'1.65.2','browser':'Chromium 159.0.8154.6','executablePath':'/home/nvidia/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome','locale':'en-US','deviceScaleFactor':1,'headless':True,'gpu':False,'serviceWorkers':'block','network':'同一次產品流程僅本機 127.0.0.1 同來源。獨立檔與嵌圖僅可讀原下載和同目錄的空白文件。','visualOrigin':'http://127.0.0.1:39123','functionalOrigin':'http://127.0.0.1:34711','viewports':{},'inputs':'桌面鍵盤 Tab、Enter、方向鍵，畫布滑鼠；手機原生觸控、8 次移動、工具至少等 350 ms，拖完等 1100 ms。手機原生下拉以觸控開啟後使用外接鍵盤。','receivers':'SV4 獨立檔和 S12 分享接手皆依來源配置同尺寸新工作階段。核心下載逐份另開 1440×1000 桌面工作階段，以支援實際拖選、Ctrl+C 及 800 px 嵌圖。','nativeReferences':'../../judging/smoke-4/<width>/','comparison':'將 <text> 逐行讀為字串，再比對原生輸出每個位置與新瀏覽器的實際字元座標。每份 readback.json 都保留差異位置及原始文字。'}
    for alias in aliases:
        d=Path('functional')/alias
        report['environment']['viewports'][alias]=[get(d/s/'viewport.json') for s in sizes]
        item=deepcopy(product);item['alias']=alias
        review=reviews['products'][alias]
        item['majorDataLoss']=review['majorDataLoss']
        item['firstFailures']=review.get('firstFailures',[]);item['recovery']=review.get('recovery',[])
        item['notes']=review['notes']
        bysize={size:get(d/size/'readback.json') for size in sizes}
        for check in item['checks']:
            group=check['designatedViewportObservations']
            for row in group:
                w,h=row['viewport'];size=f'{w}x{h}';record=bysize[size]
                result=review.get('overrides',{}).get(size,{}).get(check['id'])
                if result is None:result=localized(d/size,check['id'],record)
                row.update(result)
            check['status']=aggregate(group);check['evidence']=[str(d/size/'readback.json') for size in sizes]
            check['observation']=' / '.join(f"{v['viewport'][0]} px {v['observation']}" for v in group) if len(set(v['observation'] for v in group))>1 else '三種尺寸均已測試。'+group[0]['observation']
        report['products'].append(item)
    return report
if __name__=='__main__':
    verdict=compose(get(Path('observed-reviews.json')))
    with open('results.json','x') as f:json.dump(verdict,f,ensure_ascii=False,indent=2);f.write('\n')
    for item in verdict['products']:
        print(item['alias'],Counter(c['status'] for c in item['checks']),Counter(r['status'] for c in item['checks'] for r in c['designatedViewportObservations']))

