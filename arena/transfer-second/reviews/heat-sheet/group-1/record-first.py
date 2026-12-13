import datetime as d,json
from pathlib import Path
v=json.load(open('visual-first.json'))
ev=['visual-first.json','phone/1.png','phone/2.png','reopened.jpg','reseed-prompt.jpg','imported.jpg']
for a in ['Q08','Q06','Q10','Q03']:
 root=('journey2/' if a in ('Q08','Q10') else 'journey/')+a+'/'
 ev.extend(root+x for x in ('current.png','reseed-prompt.png','reseed.png','reopened.png','draft-reopened.png','import-prompt.png','imported.png','continued.png','recovered.png','imported-draft.png','handoff.json','current.csv'))
 ev.extend(['restore/'+a+'/current.pdf','restore/'+a+'/original.png'])
assert all(Path(x).exists() for x in ev)
g={x:v[x] for x in ['group','visualOrder','visualReason']}
g.update(easeOrder=[['Q08'],['Q06','Q10'],['Q03']],overallOrder=[['Q10'],['Q06'],['Q08'],['Q03']],easeReason='Q08 用 Mila 旁的雙向箭頭、Ava 所在道兩次觸控即可換道，手機捲到下方仍有復原鈕。重開直接回到 Liam 已選取的 01:09.77。Q06 的 Swap lanes 與 Resume draft 易找，換道後手機須回上方復原。Q10 換道從編輯窗進入，兩組並排挑人省去跨卡尋找，320×480 要再往下捲到第 5 道。兩者並列。Q03 通知能立即復原、退賽列能直接恢復，但小螢幕換道時控制區與提示佔去上半部的大塊空間，需多捲動來比對兩組。',overallReason='明天交給新志工會留 Q10。按 Reseed 前可逐筆對照五次道次變動，兩名 Ava 都列出編號及新舊位置。移轉後 50 公尺頁籤旁仍可見 100 公尺有草稿，印表可選單項或全賽。Q06 清楚區分 Edited、Scratched 與已存時間，且匯入前會列人數、退賽和草稿數，排第二。Q08 對原操作員的接續速度最佳，但匯入後要去另一項翻看草稿，重編前僅列規則。Q03 有恢復捷徑，匯入確認較籠統，手機上查閱跨組選手比較費力。',evidence=ev)
j=dict(reviewer=v['reviewer'],judgedAt=d.datetime.now(d.timezone.utc).isoformat(),groups=[g],tokens=None,cost=None)
with open('first-judgments.json','x') as f:json.dump(j,f,ensure_ascii=False,indent=2)
print(j['judgedAt'])
