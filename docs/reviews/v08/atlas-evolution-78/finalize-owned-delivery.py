#!/usr/bin/env python3
"""Finish the owned candidate: exact source patch, native-field ledger, reproducible handoff, cleanup."""
from pathlib import Path
from datetime import datetime,timezone
import difflib,importlib.util,json,os,re,shutil,socket,subprocess
ROOT=Path(__file__).resolve().parents[4]
DOC=ROOT/'docs/reviews/v08/atlas-evolution-78'
OWN=ROOT/'.artifacts/atlas-evolution-78'
EVIDENCE=ROOT/'evidence/v08/atlas-evolution-78'
SOURCE=OWN/'source';BEFORE=OWN/'source-before';ACTUAL=Path('/home/nvidia/ping/training-atlas')
now=datetime.now(timezone.utc).isoformat()
def write_json(path,value):path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n')
latest=json.loads((EVIDENCE/'latest-replay.json').read_text());out=Path(latest['evidence'])
report=json.loads((out/latest.get('report','replay-result.json')).read_text())
assert report['result']=='completed' and report['completedActions']==33 and not report['actionFailures']
assert report['plannedFinish']['setStatuses']==['completed','planned','planned']
gates=[json.loads(x) for x in (EVIDENCE/'final-build-output.jsonl').read_text().splitlines() if x.startswith('{')]
gate=next(x for x in gates if x.get('id')=='final-build-gates')
assert gate['ok'] and all(gate['result'][x]['code']==0 for x in ['tests','types','build'])
test_text=(EVIDENCE/'final-affected-tests.log').read_text()
assert re.search(r'\btests 99\b',test_text) and re.search(r'\bpass 99\b',test_text) and re.search(r'\bfail 0\b',test_text)
def listening(port):
 with socket.socket() as sock:
  sock.settimeout(.3);return sock.connect_ex(('127.0.0.1',port))==0
ports={str(p):not listening(p) for p in [23078,23079,23080,23081]}
assert all(ports.values()),ports

baseline=json.loads((DOC/'source-before-manifest.json').read_text())
expected_changed=[
'apps/web/src/components/FirstDaySetup.tsx','apps/web/src/components/OverviewBlocks.tsx',
'apps/web/src/components/SetLogger.css','apps/web/src/components/TodayOverview.css',
'apps/web/src/components/TodayOverview.tsx','apps/web/src/lib/meal-totals.ts',
'apps/web/src/pages/Nutrition.css','apps/web/src/pages/Nutrition.tsx',
'apps/web/src/pages/Overview.tsx','apps/web/src/pages/Training.css',
'apps/web/src/pages/Training.tsx','apps/web/src/styles/shell.css',
'tests/meal-totals.test.ts','tests/overview-reading.test.ts','tests/training-save-planned.test.ts']
preimages=sorted(str(p.relative_to(BEFORE)) for p in BEFORE.rglob('*') if p.is_file())
assert preimages==sorted(expected_changed),preimages
patch=[];changed=[];unexpected=[];missing=[];actual_divergence=[];after_files=[];backend_config_checked=0
for item in baseline['files']:
 rel=item['path']
 if rel not in expected_changed:continue
 candidate=SOURCE/rel;actual=ACTUAL/rel
 if not candidate.is_file():missing.append(rel);continue
 after_files.append({'path':rel,'bytes':candidate.stat().st_size})
 if rel in expected_changed:
  before=(BEFORE/rel).read_bytes();after=candidate.read_bytes()
  assert before!=after,rel
  if not actual.is_file() or actual.read_bytes()!=before:actual_divergence.append(rel)
  patch.extend(difflib.unified_diff(before.decode().splitlines(keepends=True),after.decode().splitlines(keepends=True),fromfile='a/'+rel,tofile='b/'+rel))
  changed.append({'path':rel,'before':str((BEFORE/rel).relative_to(ROOT)),'after':str(candidate.relative_to(ROOT)),'beforeBytes':len(before),'afterBytes':len(after),'originalFullContentsRetained':True})

assert not missing,missing
assert not unexpected,unexpected
assert not actual_divergence,actual_divergence
assert len(changed)==15
(DOC/'source.patch').write_text(''.join(patch))
owned_before={'source':str(ACTUAL),'copiedAt':baseline['copiedAt'],'scope':'The 15 explicitly owned source paths only. Other current shipping paths remain out of scope.','files':[{'path':x['path'],'bytes':x['beforeBytes'],'fullContents':x['before']} for x in changed]}
write_json(DOC/'source-before-owned-manifest.json',owned_before)
after_manifest={'candidate':str(SOURCE),'createdAt':now,'files':after_files,'changedFiles':[x['path'] for x in changed],
'externalReferences':{'nodeDependencies':'individual links to /home/nvidia/ping/training-atlas/node_modules; candidate .vite-temp is owned','public':str(ACTUAL/'apps/web/public'),'mcpTypeImports':str(ACTUAL/'apps/mcp')}}
write_json(DOC/'source-after-manifest.json',after_manifest)
change_manifest={'createdAt':now,'beforeSource':str(ACTUAL),'beforeDist':'.artifacts/atlas-evolution-67/dist-integrated-actual','afterSource':str(SOURCE),'afterDist':str(OWN/'dist-frozen'),
'changedFiles':changed,'changedFileCount':len(changed),'unchangedFileCount':len(after_files)-len(changed),'allCandidateSourceFiles':len(after_files),
'backendAndConfigFilesCompared':0,'nonOwnedPaths':'Out of scope. Current shipping sources are preserved; no comparisons or overwrites on those paths.','unexpectedSourceChanges':unexpected,'actualSourceDivergence':actual_divergence,
'patch':'docs/reviews/v08/atlas-evolution-78/source.patch','comparison':'Direct complete file contents; no added fingerprint or checksum mechanism'}
write_json(DOC/'source-change-manifest.json',change_manifest)

spec=importlib.util.spec_from_file_location('native',DOC/'compare-native.py');native=importlib.util.module_from_spec(spec);spec.loader.exec_module(native)
comparisons={}
for entry in report['comparisons']:
 data=json.loads((out/entry['file']).read_text())
 assert data['substantiveDifferenceCount']==0 and not data['relationshipDifferences']
 assert data['comparedLeafFields']==2785
 for r in data['recordReports']:
  assert all(d['path'] in ['/userId','/updatedAt','/revision'] for d in r['metadataDifferences'])
 assert all(d['path']=='/0/value/ownerId' for d in data['headerDifferences'])
 comparisons[entry['file']]={'counts':entry,'headerDifferences':data['headerDifferences'],'metadata':[{'id':r['id'],'kind':r['kind'],'differences':r['metadataDifferences']} for r in data['recordReports'] if r['metadataDifferences']],'relationships':data['allRelationships']}
original,_=native.read(out/'original-native.json');final,_=native.read(out/'source-final.atlas')
a={x['value']['id']:x['value'] for x in original if x['type']=='record'}
b={x['value']['id']:x['value'] for x in final if x['type']=='record'}
intent=[]
food=[]
for record_id in sorted(a):
 ds=native.differences(a[record_id]['data'],b[record_id]['data'])
 if ds:intent.append({'id':record_id,'kind':a[record_id]['kind'],'changes':ds})
 if a[record_id]['kind']=='nutrition_records':
  old=a[record_id]['data']['calculation']['input']['items'];new=b[record_id]['data']['calculation']['input']['items']
  assert isinstance(old,list) and old,record_id
  assert old==new,record_id
  food.append({'id':record_id,'completeItemsUnchanged':True,'originalItems':old,'finalItems':new})
assert sum(len(x['changes']) for x in intent)==5,intent
planned=json.loads((out/'compare-planned-finish.json').read_text())
assert planned['substantiveDifferenceCount']==0 and not planned['relationshipDifferences']
assert all(d['path'] in ['/updatedAt','/revision'] for r in planned['recordReports'] for d in r['metadataDifferences'])
ledger={'createdAt':now,'comparisons':comparisons,'intentionalDataChanges':intent,'completeFoodItemPreservation':food,
'createdAtChanges':[],'plannedFinish':planned,'interpretation':'Owner ids change on importing to a separate synthetic account. Four edited source records change updatedAt/revision. Every remaining native field and relationship is equal. Partial Finish changes the session status and recordedAt as intended; its update metadata changes; set statuses remain completed/planned/planned.'}
write_json(EVIDENCE/'native-field-ledger.json',ledger)

rows=[json.loads(x) for x in (out/'worker-output.jsonl').read_text().splitlines() if x.startswith('{')]
by_id={x['id']:x for x in rows if 'id'in x}
matrix=by_id['layout-matrix']['result']
assert matrix['states']==40 and matrix['fontRatios']==[2] and not matrix['overflows'] and not matrix['brandCollisions']
assert by_id['first-use-matrix']['result']['states']==8
assert by_id['full-browser-reopen-online']['result']['sessionExact'] and by_id['full-browser-reopen-online']['result']['mealExact']
assert by_id['full-browser-reopen-offline']['result']['offlineBeforeNavigation']
assert by_id['offline-edit-reopen-then-online']['result']['offlineNoteExact']
assert all(x['noteExact'] for x in by_id['transfer-full-native-ui-check']['result']['results'])
assert "effortScale:'RPE'" in (DOC/'planned-ui.js').read_text()
verification={'createdAt':now,'taskId':'5c3ea3cb446d4aaea80181bf37b0a1ce','frozenDist':str(OWN/'dist-frozen'),'beforeDist':str(ROOT/'.artifacts/atlas-evolution-67/dist-integrated-actual'),
'tests':{'passed':99,'failed':0,'files':gate['result']['tests']['argv'][3:]},'typecheckExitCode':0,'buildExitCode':0,
'replay':report,'layout':{'mainStates':40,'firstUseStates':8,'plannedWorkoutStates':8,'totalViewportStates':56,'viewports':['1440x960','320x780','390x480','390x844'],'scales':[1,2],'fontRatios':matrix['fontRatios'],'pageOverflows':matrix['overflows'],'brandCollisions':matrix['brandCollisions']},
'nativeControls':by_id['native-local-boundaries']['result'],'numericUndoRedo':by_id['short-numeric-save']['result'],
'longNotes':by_id['transfer-full-native-ui-check']['result']['results'],'sets':by_id['transfer-full-native-ui-check']['result']['sets'],
'changedSourceCount':15,'cold73ScoreUnchanged':84,'newScore':None,'portsClosed':ports}
write_json(EVIDENCE/'verification.json',verification)

p=DOC/'worker.cjs';s=p.read_text();s=s.replace("const media=path.join(own,'dist-composition-a');","const media=fs.existsSync(path.join(own,'dist-composition-a','index.html'))?path.join(own,'dist-composition-a'):path.join(root,'.artifacts/atlas-evolution-78/dist-frozen');");p.write_text(s)
cleanup={'at':now,'portsClosedBeforeCleanup':ports,'beforeDf':subprocess.check_output(['df','-P','/'],text=True),'removed':[],'preserved':['source','source-before','dist-frozen','compositions/a','all native archives','all evidence and original failures','all docs']}
cleanup_names=['before-empty','a-empty','b-empty','source-empty','transfer-empty','workflow-empty','browser-before','browser-a','browser-b','browser-reference','browser-source','browser-transfer','browser-workflow','dist-composition-a','dist-composition-b','dist-candidate']
for name in cleanup_names:
 p=OWN/name
 if p.exists():
  assert not p.is_symlink(),str(p)
  logical=sum(f.stat().st_size for f in p.rglob('*') if f.is_file() and not f.is_symlink())
  shutil.rmtree(p);cleanup['removed'].append({'path':str(p.relative_to(ROOT)),'logicalBytes':logical})
cache=SOURCE/'node_modules/.vite-temp'
if cache.exists() and not cache.is_symlink():shutil.rmtree(cache);cleanup['removed'].append({'path':str(cache.relative_to(ROOT)),'kind':'owned Vite temporary cache'})
cleanup['afterDf']=subprocess.check_output(['df','-P','/'],text=True)
cleanup['rootUsePercent']=int(cleanup['afterDf'].splitlines()[-1].split()[4].rstrip('%'))
assert cleanup['rootUsePercent']<80,cleanup['afterDf']
cleanup['portsClosedAfterCleanup']={str(p):not listening(p) for p in [23078,23079,23080,23081]}
assert all(cleanup['portsClosedAfterCleanup'].values())
assert (OWN/'dist-frozen/index.html').exists()
write_json(EVIDENCE/'cleanup.json',cleanup)

table='\n'.join('| '+x['path']+' | '+str(x['beforeBytes'])+' | '+str(x['afterBytes'])+' |' for x in changed)
meta=json.loads((out/'compare-source-final.json').read_text())
meta_rows=[]
for r in meta['recordReports']:
 ds={d['path']:d for d in r['metadataDifferences']}
 if '/revision' in ds:meta_rows.append('| '+r['id']+' | '+r['kind']+' | '+str(ds['/revision']['expected'])+' → '+str(ds['/revision']['actual'])+' | '+ds['/updatedAt']['expected']+' → '+ds['/updatedAt']['actual']+' |')
native_table='\n'.join('| '+x['file']+' | '+str(x['actualRecordCount'])+' | '+str(x['actualRelationshipCount'])+' | '+str(x['comparedLeafFields'])+' | '+str(x['substantiveDifferenceCount'])+' | '+str(x['metadataDifferenceCount'])+' |' for x in report['comparisons'])
fence=chr(96)*3
readme=f"""# Training Atlas evolution78 — implementation handoff

候選版已凍結，等待全新 reviewer 的 UI 判斷。這次實作者沒有重評 Cold73；原封存分數維持 84/100。

- Task: 5c3ea3cb446d4aaea80181bf37b0a1ce
- Before UI: {ROOT}/.artifacts/atlas-evolution-67/dist-integrated-actual
- After UI: {OWN}/dist-frozen
- Candidate source: {SOURCE}
- Full original contents of all 15 changed files: {BEFORE}
- Exact patch: {DOC}/source.patch
- Before / after / change manifests: {DOC}/source-before-owned-manifest.json, source-after-manifest.json, source-change-manifest.json
- Latest replay evidence: {out}
- Full verification: {EVIDENCE}/verification.json
- Full native-field and metadata ledger: {EVIDENCE}/native-field-ledger.json

## 實際變更

完成訓練改為較短、明確的工作區，今日紀錄緊接其後；進行中的訓練保留逐組預覽。長訓練名稱使用原生 disclosure，原始完整字串可展開。沒有觀測值的 wearable 卡片不再佔據首頁主要位置；使用者明確設定的卡片仍依設定顯示。已有餐點但熱量未知時仍顯示攝取內容。

側欄品牌與下方設定／同步狀態採 intrinsic wrapping。RPE 恢復原生 appearance，數字與控制器以自身內容決定寬度。原生日期與相鄰既有控制按完整群組換行。字體尺度沿用原產品，沒有為測試縮小文字。

儲存按鈕使用既有編輯頁狀態位置。一般 Save 後保留在編輯內容；明確的 analysis return 保留其返回行為。Finish 仍是獨立結束動作。首次使用標題簡化，匯入既有紀錄放在連接裝置之前。

餐點只有 note/date/status 改變時，frontend 沿用原完整 food item，保留 food.version 與 source.version。餐名或營養值真正改變時才重建食物資料。server model 維持原樣。

## 構圖選擇

A、B 都以候選 source 真正建置，正常字級、全新設定檔、同一份原生 archive 拍攝 desktop / 390px / 320px。

| 觀測 | A | B |
|---|---:|---:|
| Desktop 訓練區高度 | 440.06px | 226.38px |
| Desktop 日誌起點 | y=285px | y=335px |
| 390px 訓練區高度 | 398.14px | 253.34px |
| 390px 日誌起點 | y=668.80px | y=353.80px |
| 320px 訓練區高度 | 447.69px | 253.34px |
| 320px 日誌起點 | y=782.80px | y=353.80px |

採用 B。390×844 正常畫面四條當日紀錄都能進入底部導覽上方；桌面日誌起點晚 50px，換得較短、獨立的完成訓練橫幅。完整比較與 OilUI / Hevy 官方來源在 composition-decision.md；A 的原始淡字色失敗、A/B 圖片、幾何測量均保留。

## 驗證結果

99/99 受影響測試通過，typecheck exit 0，frozen build exit 0。最終真實瀏覽器 replay 完成 33/33 actions，沒有 UI action failure。40 個主要畫面、8 個首次使用畫面、8 個 planned workout 畫面涵蓋 1440×960、320×780、390×480、390×844，每個正常／2×情境都 fresh reload。

2×方法先讀原始 computed font-size，再對實際文字和 native control 套用兩倍像素值；HTML/root/font zoom 維持 1，沒有重複放大祖先。新出現的文字也以原始尺度處理。40 個主要狀態的倍率皆為 2，page overflow 與 brand/h1 collision 均為 0。完整 PNG、ARIA、座標、字體與控制器數值保留。另實際操作 RPE 7.5、native date 年份、長筆記 caret、numeric Undo/Redo 與 Save。

320px RPE 原生值 7.5 完整顯示，字體 32px；390px native date 值 2026-12-06，appearance auto、32px，年份選取與日曆控制器完整。390×480 的長筆記完成原生中段修改、Undo/Redo 與可見 Save。Save 後留在 editor 並聚焦「已存本機」狀態。

| 完整比較 | Records | Relationships | Leaf fields | 非預期內容差異 | 明列 metadata 差異 |
|---|---:|---:|---:|---:|---:|
{native_table}
| planned partial Finish | 6 | 11 | 159 | 0 | 2 |

首次匯入、真實編輯後儲存、完整關閉 browser 後重開、第一次導航之前設定 offline、離線編輯保存再次重開，以及不同 empty runtime/profile 的 UI 原生移轉均完成。四份完整 notes 長度 679 / 428 / 409 / 379；六組 values 完整保留。六組依序為 (40,6,7)、(45,6,7.5)、(30,8,7)、(32.5,8,8)、(25,10,7)、(27.5,10,8)，分別表示 weight/reps/RPE。

新建工作流程建立三組 60×5@7、62.5×5@7.5、65×5@8，記錄第一組、保存後兩組 planned，完整關閉並重開 browser，再執行 partial Finish。三組狀態保持 completed/planned/planned。完整比較中只有 session.status 與 recordedAt 為預定內容變更，以及該 session 的 revision/updatedAt 更新。

## 明列 metadata

第一次匯入及不同帳戶移轉，各 16 筆 userId 與 archive header ownerId 改為目標 synthetic 帳戶。createdAt 沒有改變。原始資料加上預定內容編輯後，四筆編輯紀錄更新如下：

| Record id | Kind | Revision | updatedAt |
|---|---|---|---|
{chr(10).join(meta_rows)}

全部 owner 原值／新值、完整時間戳、每筆 metadata、24 個關係與完整 food items 在 native-field-ledger.json。原始資料到最終資料的五個預定內容欄位為 session note、第二組深蹲 weight/reps、早餐 note、午餐 note；原字串與新字串完整列出，沒有只比摘要。

## 原始失敗與修正紀錄

第一次 affected tests 為 97/99：一項是首用標題的舊文字斷言，另一項是真正的「已有餐點、熱量未知」顯示回歸。候選修正後同五個測試檔 99/99 全過。原失敗 log 保留。

最終 UI replay 的 33 個動作已完成；第一次 collector 將 UI label rpe 當成原生欄位，第二次將 enum 寫成小寫。實際原生 schema 為 effort 及 effortScale: RPE。修正 collector 後，以同一批匯出 archives 逐欄比較取得完成結果，沒有重跑 UI，也沒有更改產品資料。replay-result.json、兩份失敗 collector log 與 replay-result.collected.json 均保留；未來 replay 的 expected mapping 已修正。

## 一鍵重跑

{fence}sh
cd /home/nvidia/ping/productive-ui
python3 docs/reviews/v08/atlas-evolution-78/replay.py
{fence}

重跑使用 frozen dist、全新 synthetic empty workspaces/browser profiles、ports 23078/23079/23081。執行前確認端口可用，完整輸出寫入新的 evidence 子目錄。finally 關閉 browser/runtime、drain stdout/stderr、保留原生 archives 和證據，再清除自己的資料庫與 profiles。

可重跑 build 與受影響測試：

{fence}sh
cd /home/nvidia/ping/productive-ui
python3 docs/reviews/v08/atlas-evolution-78/verify-build.py
{fence}

## 精確變更檔案

| Path | Before bytes | After bytes |
|---|---:|---:|
{table}

此次交付精確涵蓋 15 個 owned source paths，每檔都有完整 before/after 原文與 diff。這 15 檔目前 actual shipping 原文均與保留 preimages 逐位元組相同。其他 shipping 路徑記為 out of scope，保留其同時進行的變更；不讀取、輸出或覆寫那些內容。這次產品修改範圍只有 frontend 與三個受影響測試檔，backend/config 未修改。

## 清理

所有自有 browser/runtime 已關閉，ports 23078/23079/23080/23081 關閉。已移除完成的 runtime DB、profiles、中間 A/B/candidate build 與自己的 Vite cache。保留 frozen dist、candidate source、完整 source-before、A 構圖來源、全部 raw native archives、截圖、原始失敗與完整輸出。依賴採共用 symlinks；媒體由已保留 frozen build 共用。清理後 / 使用率 {cleanup['rootUsePercent']}%，詳細清單在 evidence/v08/atlas-evolution-78/cleanup.json。
"""
(DOC/'README.md').write_text(readme)
print(json.dumps({'result':'completed','sourceChanged':len(changed),'sourceFiles':len(after_files),'backendConfigCompared':backend_config_checked,'frozenDist':str(OWN/'dist-frozen'),'testsPassed':99,'uiActions':33,'viewportStates':56,'native':report['comparisons'],'partialFinish':report['plannedFinish'],'portsClosed':cleanup['portsClosedAfterCleanup'],'rootUsePercent':cleanup['rootUsePercent'],'removedCount':len(cleanup['removed']),'readme':str(DOC/'README.md'),'patch':str(DOC/'source.patch')},ensure_ascii=False))
