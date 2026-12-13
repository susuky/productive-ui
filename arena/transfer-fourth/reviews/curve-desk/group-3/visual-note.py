from pathlib import Path
import json,datetime as dt
aliases=['V18','V36','V07','V05']
stamp=dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds')
evidence=[str(p) for a in aliases for p in sorted(Path('visual',a).glob('*/*.png')) if p.stem in ('initial','active')]
assert len(evidence)==40
reason='V18 在桌面把目前列、曲線和殘差用同一條橘色定位帶串起，數值框清楚，結果靠上。320×480 首屏就見方程與兩張圖，底欄遮住部分排除區；修改後四個手機尺寸都看得到 s3 和 +0.042000。V36 把量測 0.76 與擬合 0.718000 放一起，殘差圖直接標 +0.0420，桌面最擅長核對單點。320 寬度改用分行卡片，修改後 320×568 遇到固定表頭，s3 的名字與量測分在兩區，較難掃讀。V07 的紫色菱形把未知樣本投影到線上，390×640 編輯後能整批看標準與結果；320×480 初始殘差圖在首屏下方，原始 +0.066667 會在窄欄換行。V05 桌面逐點標 ID，加上正負殘差短條，320×480 首屏則看不到殘差，修正後主要靠小回復箭頭與輸入框底色追蹤。'
obj=dict(reviewer='anonymous-curve-g3',judgedAt=stamp,group=3,visualOrder=[[a] for a in aliases],visualReason=reason,evidence=evidence,tokens=None,cost=None)
with open('visual-first.json','x') as f:json.dump(obj,f,ensure_ascii=False,indent=2)
print(stamp)

