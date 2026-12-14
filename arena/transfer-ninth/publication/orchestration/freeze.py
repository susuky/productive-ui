from pathlib import Path
import json,shutil,datetime,os,subprocess,sys
BASE=Path(__file__).resolve().parent
PREP=BASE.parent/'transfer-ninth-preparation'
method=BASE/'method-review'
assert (method/'FINAL').is_file()
review=json.loads((method/'phase2.json').read_text())
assert review.get('methodApproved') and review.get('allow36BuildersAfterFreeze')
assert not (BASE/'protocol.json').exists()
assert not any((BASE/'runs').iterdir())
p=json.loads((BASE/'protocol-draft.json').read_text())
a=json.loads((BASE/'private/assignment-slot-amended.json').read_text())
slots={'new-product':'warp','existing-product':'translate','mature-extension':'svg'}
rows=[{**r,'task':slots[r['slot']]} for r in a['rows']]
(BASE/'private/assignments.json').write_text(json.dumps(rows,indent=2)+'\n')
review_text="""# 匿名成品審查

先讀 environment.md、本題 TASK.md、visual-steps.md 與指定組的 comparison.json。按固定順序用四件產品的可見介面，取得四個等價狀態、每態三種尺寸。環境文件在視覺之前可讀；judging/、作者紀錄、產品源碼與身分表在此階段不可讀。保留原始畫面、等待值、無法到達的狀態與實際順序。先封存 visual.json 的完整四件分層排序、平手、未觀察配對與理由。

之後另開乾淨環境，讀 judging/checks.json 與該題的補充判讀，完成十二項核心、每項三種指定尺寸。由可見控制、真實鍵盤與觸控操作。實際下載原生檔，逐欄或逐行獨立讀回，再交給新環境與指定原版接收器繼續編輯。不可預寫內部狀態、造下載或改成品。每尺寸記錄 passed、failed、blocked 或 unobserved。任一尺寸失敗則該核心失敗；全數通過才是通過；其他情形保持未決。保留首筆失敗、恢復、原版既有行為與額外測試。

results.json 使用 review-format.json 的 products、checks、designatedViewportObservations。每條原生流程保留實際輸出及重播所需的精簡操作紀錄。rankings.json 另寫 easeOrder 與 overallOrder 的完整分層排序和 unobservedPairs。overall 是明天繼續這項工作會留下哪一件。未觀察配對優先於名次推斷。只記實際操作成本，不推算 Token。

閱讀 review-protocol.json 的共用方法、資料損失定義及環境。發現新的損失序列時先保存輸入與同等意圖，另外對四件及有此能力的原版做配對補測，不取代十二項初判。保存 review.md 與 FINAL，之後才讀作者結論。身分由主代理於全部原判封存後揭露。不要讀其他組或其他研究、修改成品、再建產品或重複取樣。

只保存每個決定性狀態及真實失敗所需的原圖，不逐個定位器截圖。關閉自建瀏覽器和伺服器。所請求模型與推理另列；actualModel、actualReasoning、actualTokens、costUSD 皆為 null，除非 Host 實際提供明確回執。
"""
for task in p['tasks']:
 src=PREP/task;dst=BASE/'inputs'/task
 assert not dst.exists()
 dst.mkdir();shutil.copy2(src/'TASK.md',dst/'TASK.md')
 shutil.copytree(src/'inputs',dst/'inputs',copy_function=os.link)
 private=BASE/'private'/task;private.mkdir(exist_ok=True)
 shutil.copytree(PREP/'judging'/task,private/'judging',copy_function=os.link)
 if task=='translate':
  shutil.copy2(method/'private/t12-interpretation.md',private/'judging/t12-interpretation.md')
  shutil.copy2(PREP/'judging/tools/translate-repeat.cjs',private/'judging/translate-repeat.cjs')
 pathmap={'originalPreparationRoot':'../transfer-ninth-preparation','inputPrefixInOriginal':task+'/inputs/','anonymousInputRoot':'original/','originalJudgingPrefix':'judging/'+task+'/','anonymousJudgingRoot':'judging/','nativeRecords':'All baseline paths retain preparation-root semantics; the matching task subtree is copied here unchanged.','T12Script':'translate-repeat.cjs' if task=='translate' else None}
 (private/'judging/source-paths.json').write_text(json.dumps(pathmap,indent=2)+'\n')
 checks=json.loads((private/'judging/checks.json').read_text())
 template={'task':task,'group':None,'environment':{},'actualModel':None,'actualReasoning':None,'actualTokens':None,'costUSD':None,'products':[{'alias':'ALIAS','majorDataLoss':{'observed':False,'evidence':[]},'checks':[{'id':c['id'],'status':'unobserved','observation':'','evidence':[],'designatedViewportObservations':[{'viewport':v,'status':'unobserved','observation':'','evidence':[]} for v in p['viewports']]} for c in checks['checks']]}]}
 (private/'review-format.json').write_text(json.dumps(template,ensure_ascii=False,indent=2)+'\n')
 # No condition identities or expected answers in the pre-visual protocol.
 r={k:v for k,v in p['review'].items() if k not in ['states','counterbalancing']}
 r.update(task=task,viewports=p['viewports'],environment=p['environment'],comparativeEvidence='Keep all pass/fail/blocked/unobserved observations; judge before identity disclosure.')
 (private/'review-protocol.json').write_text(json.dumps(r,ensure_ascii=False,indent=2)+'\n')
 (private/'REVIEW.md').write_text(review_text)
p['methodReview']={'status':'approved_for_freeze','source':'method-review/phase2.json','final':'method-review/FINAL','phase1':'method-review/phase1.json'}
p['developmentEntryDecision']['status']='approved-by-root-after-independent-development-and-method-gates'
p['frozenAt']=datetime.datetime.now(datetime.timezone.utc).isoformat()
p['state']='frozen-before-first-builder'
p['assignmentSource']='private/assignments.json'
p['inputPreparation']['frozenInputRoot']='inputs/'
p['inputPreparation']['methodReview']='approved'
p['review']['privateInterpretations']={'translate/T12':'private/translate/judging/t12-interpretation.md'}
p['plannedDesignatedObservations']=1296
p['plannedAggregatedCores']=432
(BASE/'protocol.json').write_text(json.dumps(p,ensure_ascii=False,indent=2)+'\n')
progress={'frozenAt':p['frozenAt'],'preserved':0,'remaining':36,'runs':[{**r,'state':'pending'} for r in sorted(rows,key=lambda r:(r['wave'],r['slot']))]}
(BASE/'progress.json').write_text(json.dumps(progress,indent=2)+'\n')
print('FROZEN',p['frozenAt'])
print((method/'phase2.md').read_text())
first=[r for r in rows if r['wave']==1]
for r in first:
 subprocess.run([sys.executable,str(BASE/'stage-run.py'),r['id']],check=True)
 run=BASE/'runs'/r['id']
 message='你是獨立產品建構者。使用 WebCodex ll1，專案 /home/nvidia/ping/productive-ui，沿用 task_id 1214cc40ec59459d9398ea927fad13c1。唯一工作目錄為 /home/nvidia/ping/productive-ui/.artifacts/joint-iteration/transfer-ninth/runs/'+r['id']+'。第一次讀取工作區即記錄 Runner UTC startedAt，先讀這個目錄的 RUN.md，再讀 input/TASK.md 與所提供檔案，依 RUN.md 完成這一次產品需求。若有 guide/SKILL.md，完整讀取並使用相關材料。只在指定目錄工作，不讀父研究、其他建構者、評審、隱藏資料或其他設計指南，不啟用其他代理。目標約 900 工作秒，包含實作與自己的實際操作檢查；保留實際失敗及超時。完成後寫一次 delivery.json，關閉自建瀏覽器與伺服器並停止修改。請直接開始。'
 (run/'dispatch-request.json').write_text(json.dumps({'recordedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'task_name':'ninth_build_'+r['id'],'model':'gpt-6.3-astra','reasoning_effort':'max','fork_turns':'none','message':message,'actualModel':None,'actualReasoning':None,'actualTokens':None,'costUSD':None},ensure_ascii=False,indent=2)+'\n')
 print('REQUEST',r['id'],r['task'],r['condition'],message)
