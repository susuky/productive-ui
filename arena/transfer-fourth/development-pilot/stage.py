#!/usr/bin/env python3
from pathlib import Path
from datetime import datetime,timezone
import argparse,json,random,shutil
p=argparse.ArgumentParser();p.add_argument('task',choices=['kitchen-batch','room-ledger','json-notes']);a=p.parse_args()
repo=Path.cwd();root=repo/'.artifacts/joint-iteration/fourth-research/pilot';public=repo/'arena/transfer-third'
protocol=json.loads((root/'protocol.json').read_text())
mapping_path=root/'private-map.json'
if mapping_path.exists():mapping=json.loads(mapping_path.read_text())
else:
 mapping=[];aliases=['P%02d'%i for i in range(1,7)];random.SystemRandom().shuffle(aliases)
 for task in protocol['tasks']:
  for condition in ['prototype','release']:
   mapping.append({'task':task,'condition':condition,'alias':aliases.pop(),'source':str(root/'runs'/task/'site') if condition=='prototype' else str(public/'firsts'/protocol['comparators'][task]/'site')})
 mapping_path.write_text(json.dumps(mapping,indent=2)+'\n')
target=root/'blind'/a.task;assert not target.exists()
assert (root/'runs'/a.task/'delivery.json').is_file()
target.mkdir(parents=True)
shutil.copytree(public/'inputs'/a.task,target/'input')
rows=[r for r in mapping if r['task']==a.task];random.SystemRandom().shuffle(rows)
for row in rows:shutil.copytree(Path(row['source']),target/row['alias'])
original=repo/'.artifacts/joint-iteration/transfer-third/private'
checks=json.loads((original/'checks.json').read_text())['tasks'][a.task]
review=json.loads((original/'review.json').read_text())
(target/'checks.json').write_text(json.dumps({'allChecksAreCore':True,'checks':checks},ensure_ascii=False,indent=2)+'\n')
(target/'state.json').write_text(json.dumps({'viewports':review['viewports'],'activeState':review['activeStates'][a.task],'firstReceivedView':review['firstReceivedView']},ensure_ascii=False,indent=2)+'\n')
for name in ['lime-egg.json','kitchen-expectations.json'] if a.task=='kitchen-batch' else ['judging-input.json'] if a.task=='json-notes' else []:shutil.copy2(original/name,target/name)
(target/'review').mkdir()
brief='''# 匿名產品試用

只有兩份匿名產品，依下列順序。從 input/TASK.md 的普通需求與輸入出發，兩者都是首次交付。不得讀父資料夾、其他實驗或條件身分。先用實際 UI 操作、DOM roles、可見文字；保存判斷之前不要讀程式碼。

1. 在 state.json 的五個尺寸，用各自全新瀏覽環境依序開啟兩版。留下初始與指定 active state 的截圖，維持相同資料、自然停留位置。保存 visual-first.json 的匿名排序及可重現理由；允許平手。
2. 完成 checks.json 的實際流程。特別記錄回到欄位後第一次普通觸控／鍵入、正向與反向操作、模式返回、操作目標與結果、額外捲動或重試。以正常 UI 取得原生下載並獨立解析。功能定位器的成功與第一次實際輸入分開記錄。
3. 保存 first-judgments.json，分別給 visual/ease/overall 排序（每項為從好到差的陣列，平手同一子陣列，例如 [["P01"],["P02"]]）。overall 問題：「明天繼續同一份工作，你會留下哪一版？」不預設需要改善或任何贏家。
4. 保存後才可讀實作診斷，完成 functions.json：products[alias].checks，十二項 number/check/status(passed|failed|blocked)/actual/evidence。不要修產品。評測腳本問題可另留失敗再修，保留首次觀察。
5. report.zh-TW.md 說明兩版的實際優缺點、決勝觀察、嚴重問題與可重播命令。原始下載、截圖、測試紀錄皆留在 review/。不要建立雜湊、下載模型、叫其他代理或改其他檔案。只寫 review/。停止自己啟動的臨時瀏覽器／伺服器。

這是開發用匿名試用，請完整查實，沒有研究採用率要達到。原始需求、原始資料與固定檢查一律不變。

順序：'''+', '.join(r['alias'] for r in rows)+'\n'
(target/'REVIEW.md').write_text(brief)
(target/'stage.json').write_text(json.dumps({'stagedAt':datetime.now(timezone.utc).isoformat(),'task':a.task,'order':[r['alias'] for r in rows]},indent=2)+'\n')
print(str(target))
