from pathlib import Path
import json,datetime as dt
v=json.load(open('visual-first.json'))
evidence=v['evidence']+[str(p) for a in ['V18','V36','V07','V05'] for folder in ['visual','receive'] for p in sorted(Path(folder,a).glob('*/*')) if p.name in ('events.json','local-reload.png','local-reopen.png','received-first.png','located.png','reversed.png','restored-results.png','restored-last.png','allSix-results.png','five-results.png')]
evidence+=['visual-attempt1/V36/320x480/events.json','visual-attempt1/V07/320x480/events.json','receive-attempt1/V07/320x480/events.json','receive-attempt1/V36/320x480/restored-results.png']
assert len([p for p in evidence if p.endswith('received-first.png')])==20
ease='V18 兩份 CSV 可併選、排除此點後直接在列內改值，手機底欄能在曲線、未知與標準間切換，反覆核對最快。V36 也可併選，套用後焦點回原按鈕，復原標明舊值；320 寬有內層捲動，480 高首輪觸點落在匯出表頭，縮短手勢後成功。V07、V05 都在兩表各匯一次，輸入框可直接鍵入，還原箭頭跨機可用。V07 先指出最大殘差及 ID，改後更容易核對濃度；V05 小螢幕要再滑到表格認出哪筆量測改過。'
overall='明天我留 V36。四個接收首屏全都在 s3 標出 +0.0420，除最短的 320×480 外也直接看到量測 0.76、擬合 0.718000；重開後逐筆復原 s3 保留 s5 排除。V18 來回操作很快，但接收時選到 s5，復原「開啟工作檔」整份回到示範資料。V07 可逐筆還原、以菱形對照未知與擬合線，改完及移轉仍用範例分析作名稱，320×480 接收提示暫蓋住殘差摘要。V05 可逐筆還原，ID 齊全，接收第一眼較難辨識改動及殘差方向。'
g=dict(group=3,visualOrder=v['visualOrder'],easeOrder=[['V18'],['V36'],['V07'],['V05']],overallOrder=[['V36'],['V18'],['V07'],['V05']],visualReason=v['visualReason'],easeReason=ease,overallReason=overall,evidence=evidence)
obj=dict(reviewer=v['reviewer'],judgedAt=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds'),groups=[g],tokens=None,cost=None)
with open('first-judgments.json','x') as f:json.dump(obj,f,ensure_ascii=False,indent=2)
print(obj['judgedAt'])

