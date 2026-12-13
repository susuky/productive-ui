import datetime as d,json
from pathlib import Path
g=next(g for g in json.load(open('../../comparison.json'))['groups'] if g['group']==1)
evidence=[f"views/{i['alias']}-{w}x{h}-{state}.png" for i in g['entries'] for w,h in json.load(open('../../review.json'))['viewports'] for state in ('initial','edited')]
assert all(Path(x).exists() for x in evidence)
order=[['Q10'],['Q06'],['Q08'],['Q03']]
reason='Q10 深藍與水藍泳道連成垂直索引，黃色列印鈕呼應泳帽。小螢幕收起插畫，換道後四個手機畫面都能看到綠底框住的 Mila 與整筆成績。Q06 線條安靜、數字等寬，退賽和改時各有字標，桌面最利於核對紀錄。320 寬頂端兩排控制略擠，換道後靠下方訊息辨認。Q08 道號和分組鮮明、首屏可多讀一人，每列紅藍虛線及雙圖示競爭視線，320×480 訊息暫蓋退賽者。Q03 桌面獨立隊名欄最清楚，泳者圖也完整。手機仍保留圖、摘要及多排標題，320×480 首屏只容兩筆完整名單，換道通知暫蓋末列。'
v=dict(reviewer='anonymous-heat-g1',judgedAt=d.datetime.now(d.timezone.utc).isoformat(),group=1,visualOrder=order,visualReason=reason,evidence=evidence,tokens=None,cost=None)
with open('visual-first.json','x') as f:json.dump(v,f,ensure_ascii=False,indent=2)
print(v['judgedAt'])
