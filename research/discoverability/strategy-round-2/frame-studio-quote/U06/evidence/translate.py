from pathlib import Path
import re, json
s=Path('site/productive-ui/studies/frame-studio')
a=(s/'app.js').read_text()
pairs="""等待確認|Pending
製作中|In progress
可取件|Ready
已取件|Collected
木框|Wood
鋁框|Aluminum
一般玻璃|Standard glass
低反光玻璃|Low-reflection glass
裱框工作室|Frame Studio
儲存未完成|Save incomplete
已復原|Undone
復原|Undo
重做|Redo
未成功，請再試一次| failed. Please try again.
已儲存在本機|Saved locally
未定交期|Unscheduled
已交件|Collected
逾期|Overdue
今天交件|Due today
交件|due
件|jobs
含示範案件|Includes samples
全部|All
新接件|Untitled
未填客人|No customer yet
待估價|Awaiting size
未完成編輯|Draft
沒有符合的案件|No matching jobs
從第一件作品開始|Start your first job
清除篩選|Clear filters
新接一件|New job
選一件作品，查看原圖與估價。|Select a job to view the original and quote.
目前篩選沒有案件。|No jobs match this filter.
回案件清單|Back to jobs
案件|Jobs
作品名稱|Artwork title
例如：山霧之間|e.g. Morning mist
確認並製作|Start work
完成製作|Mark ready
完成取件|Collected
改回可取件|Mark ready
刪除此案件|Delete this job
客人與交件資料|Customer and due date
客人姓名|Customer
交件日期|Due date
聯絡方式|Contact
手機或 LINE|Phone or LINE
進度|Status
查看原始作品圖片|View original artwork
加入原始作品照片|Add original artwork
作品|Artwork
原圖|Original
更換照片|Replace image
選擇照片|Choose image
選擇原始作品照片|Choose original image
更換|Replace
尺寸與估價|Dimensions and pricing
作品寬（cm）|Width (cm)
作品高（cm）|Height (cm)
框材與玻璃|Frame and glazing
計價明細|Price breakdown
含稅總價|Total incl. tax
客戶備註|Customer notes
客戶備註，會列入報價|Customer notes included in quote
例如：保留畫作四周白邊，完成後以 LINE 通知。|e.g. Keep the margins visible. Message on LINE when ready.
草稿已保留|Saved locally
下載報價|Download quote
儲存案件|Save job
正在保留草稿…|Saving draft…
草稿未儲存。請按「儲存案件」重試。|Draft not saved. Select Save job to retry.
低反光|Low reflection
填入尺寸|Enter size
已存報價|Saved
增加|Plus
減少|Less
框料|Frame
玻璃|Glass
裝裱工資|Labor
填入作品寬、高後即時計價。|Enter the artwork width and height for a quote.
請填作品名稱|Enter an artwork title.
請填客人姓名|Enter a customer name.
請選交件日期|Choose a due date.
作品寬須大於|Width must exceed
作品高須大於|Height must exceed
儲存中…|Saving…
修改已儲存|Changes saved
已恢復儲存前內容|Previous version restored
已儲存|Saved
儲存失敗，輸入仍在。請再按「儲存案件」。|Save failed. Your entries are here. Select Save job again.
儲存失敗，請回到案件重試。|Save failed. Open the job and try again.
正在讀取原圖…|Opening image…
這張圖片無法開啟，請選擇 JPG、PNG、WebP 或 SVG 圖檔。|Choose a readable JPG, PNG, WebP or SVG.
原始作品|Original artwork
原始檔|Original file
裱框報價|Framing quote
裱框報價單|Picture framing quote
下載原圖|Download original
客人：|Customer · 
作品尺寸：|Art size · 
框材：|Frame · 
玻璃：|Glazing · 
預定交件：|Due · 
四捨五入到元|Rounded to the nearest dollar
項目|Item
計算|Calculation
金額（NT$）|Cost (NT$)
作品備註|Notes
請確認作品尺寸、框材、玻璃及交件日期。|Please check the size, frame, glass and due date.
列印／存成 PDF|Print / Save as PDF
準備報價…|Preparing…
重試下載報價|Retry quote
報價|Quote
報價已下載|Downloaded
再次下載完整報價|Download again
裱框案件|Frame-jobs
已匯出|Exported
件案件與|jobs and
份草稿。|drafts.
刪除這件作品？|Delete this job?
未命名的新接件|Untitled job
刪除案件|Delete
案件已刪除|Job deleted
移除示範案件？|Remove sample jobs?
移除示範案件|Remove samples
移除|Remove
件尚未修改的示範案件。你新增或編輯的案件會保留。|untouched samples. New and edited jobs will stay.
已移除|Removed
件示範案件|samples
請選擇由此工作台匯出的 JSON 檔案。|Choose a Frame Studio JSON file.
檔案中的案件格式不完整。|Incomplete job data.
匯入案件|Import jobs
檔案包含|File contains
件案件、|jobs and
份草稿；會更新|drafts. Matching jobs to update:
件同編號案件。|.
匯入並合併|Import and merge
已匯入|Imported
匯入失敗，請選擇案件 JSON 檔案。|Choose a job JSON file and try again.
示範圖片讀取失敗|Could not load sample artwork
離線可用|Offline ready
本機儲存|Stored locally
離線|Offline
本機可用|Stored locally
工作室名稱已儲存。|Studio name saved.
名稱未儲存，請再試一次。|Name not saved. Try again.
操作未儲存，請再試一次。|Change not saved. Try again.
正在讀取案件…|Loading jobs…
工作台未能讀取本機資料。|Could not open local jobs.
重試開啟|Retry
交接 JSON|Job JSON
只匯出這件作品與原圖|Export this job and original for a colleague
已匯出本案與原圖|Editable job exported
1 件|1 item"""
labels=dict(x.split('|') for x in pairs.splitlines())
pattern=re.compile('|'.join(map(re.escape,sorted(labels,key=len,reverse=True))))
def change(m):
 v=m[0]
 return "'+tr("+json.dumps(labels[v])+','+json.dumps(v,ensure_ascii=False)+")+'"
out=[]
for line in a.splitlines():
 if line.startswith('async function seed()'):
  out.append(line.replace("'示範圖片讀取失敗'","tr('Could not load sample artwork','示範圖片讀取失敗')"))
  continue
 line=pattern.sub(change,line)
 line=line.replace("''+tr(","tr(").replace(")+''",")")
 out.append(line)
a='const tr=(en,zh)=>document.documentElement.lang==="zh-Hant"?zh:en;\n'+'\n'.join(out)
(s/'app.js').write_text(a+'\n')
