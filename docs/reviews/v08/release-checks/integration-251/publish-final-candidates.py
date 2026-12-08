"""Describe the exact integrated254/256/257 candidates without changing sealed grades."""
from pathlib import Path
import json,re
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/release-checks/integration-251'
G='https://github.com/susuky/productive-ui/blob/main/'
changed=[]
def write(name,new):
 p=R/name;old=p.read_text()
 if old==new:return
 saved=E/'before-final-candidate-status'/name;saved.parent.mkdir(parents=True,exist_ok=True);saved.write_text(old)
 p.write_text(new);changed.append(name)
for name,zh in [('README.md',False),('README.zh-TW.md',True)]:
 s=(R/name).read_text()
 s=s.replace('500組原生前後對比','503組原生前後對比').replace('500 native before/after pairs','503 native before/after pairs')
 addition=('最新整合讓 MANRI 的家庭照片保留臉部、下一位客戶從乾淨草稿開始；Stillwork 的原圖關閉控制與 Morrow 的數量比較更清楚好用。[五組254原生比較](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-254/)。借物所256保留取消預約前後的完整內容與更正姓名，69項業務資料比對通過，[另附三組原生比較](https://susuky.github.io/productive-ui/reviews/v08/borrowed-refinement-256/)。Atlas257 的獨立副本移除重複入口，釋出56px垂直空間；91筆紀錄與3個原始附件跨冷啟動、離線、還原及下一次編輯保留。[完整來源與實際操作](docs/reviews/v08/actual-refinement-257/HANDOFF.md)。' if zh else
 'The latest integration preserves the faces in MANRI’s family photograph and starts the next client with a clean draft; Stillwork’s original-image control and Morrow’s quantity comparison become clearer to use. [Five native254 comparisons](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-254/). Borrowed256 retains complete cancelled reservations and previous names, with 69 passing business-data comparisons and [three original pairs](https://susuky.github.io/productive-ui/reviews/v08/borrowed-refinement-256/). The independent Atlas257 copy removes a duplicate action and releases 56 px; 91 records and three original files survive cold/offline work, restoration and the next edit. [Complete source and native operation](docs/reviews/v08/actual-refinement-257/HANDOFF.md).')
 anchor='\n## 從實際使用中自主改進' if zh else '\n## Improve the product through use'
 assert s.count(anchor)==1
 s=s.replace(anchor,'\n'+addition+'\n'+anchor);write(name,s)
name='docs/evidence/index.html';s=(R/name).read_text()
s=s.replace('<strong>500 matched pairs</strong>, with11 new Atlas/Kanso pairs','<strong>503 matched pairs</strong>, with14 new Atlas/Kanso pairs')
atlas='<li><strong>Training Atlas257 independent copy</strong> — remove the duplicate full-row empty-log action while retaining its existing controls. The log changes from 108 px to 52 px at desktop and phone widths. Complete 91-record/three-original native work survives acknowledged Save, full cold/offline restart, unfinished drafts, fresh restore and the next edit. <a href="../cases/?case=atlas&amp;mode=after">Three new native pairs</a> · <a href="'+G+'docs/reviews/v08/actual-refinement-257/HANDOFF.md">Full source and native lifecycle</a> · <a href="'+G+'docs/reviews/v08/actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md">Save-state qualification</a>.</li>'
s,n=re.subn(r'<li><strong>Training Atlas248 independent copy</strong>[\s\S]*?</li>',atlas,s);assert n==1
borrowed='<li><strong>Borrowed256</strong> — the full original and corrected reservation remains available after cancellation, another edit, full cold/offline restart and native restore. Existing disclosures show the previous name when it changed. All 69 business-data comparisons pass; the separate rendering addendum adds four native runs. Completed-loan history253 remains intact. <a href="../reviews/v08/borrowed-refinement-256/">Three native pairs</a> · <a href="../studies/borrowed-workshop/candidate-v2/">Use the ledger</a> · <a href="'+G+'docs/reviews/v08/borrowed-refinement-256/HANDOFF.md">Complete source and original observations</a>.</li>'
s,n=re.subn(r'<li><strong>Borrowed253</strong>[\s\S]*?</li>',borrowed,s);assert n==1
anchor='<li><strong>Material249</strong>'
polish='<li><strong>MANRI, Stillwork and Morrow254</strong> — keep the family’s expressions in the phone photograph, open the next client or continue a draft in the existing studio header, use a visible 44 px image close control, and place a 47.38 px-high Compare action beside Copies. Complete two-record work, original media, later edits, keyboard/touch and offline reopening are preserved. <a href="../reviews/v08/ordinary-polish-254/">Five native pairs</a> · <a href="'+G+'docs/reviews/v08/ordinary-polish-254/HANDOFF.md">Complete source and native observations</a>.</li>'
assert s.count(anchor)==1;s=s.replace(anchor,polish+anchor)
match=re.search(r'(<script type="application/ld\+json">)([\s\S]*?)(</script>)',s);schema=json.loads(match.group(2))
for p in ['ordinary-polish-254/HANDOFF.md','borrowed-refinement-256/HANDOFF.md','actual-refinement-257/HANDOFF.md','actual-refinement-257/SAVE-REVIEW-QUALIFICATION.md']:
 url=G+'docs/reviews/v08/'+p
 if url not in schema['citation']:schema['citation'].append(url)
s=s[:match.start(2)]+json.dumps(schema,ensure_ascii=False,separators=(',',':'))+s[match.end(2):]
write(name,s)
name='docs/llms.txt';s=(R/name).read_text().replace('Current independent observations250–255','Current independent observations250–257')
old=next(line for line in s.splitlines() if line.startswith('- [Independent actual-product comparisons]'))
s=s.replace(old,'- [Independent actual-product comparisons](https://susuky.github.io/productive-ui/cases/): 503 retained pairs. Atlas257 removes the duplicate Today action and releases 56 px; 91 records and three original files survive the complete cold/offline/native-restore lifecycle. Kanso255 starts phone text53.33px earlier and passes27 complete native checks.')
anchor='- [Borrowed253 repair]'
pos=s.index(anchor)
addition='- [Borrowed256 native comparisons](https://susuky.github.io/productive-ui/reviews/v08/borrowed-refinement-256/): complete cancelled reservations, corrected contact and previous names persist;69 business-data comparisons pass.\n- [MANRI, Stillwork and Morrow254](https://susuky.github.io/productive-ui/reviews/v08/ordinary-polish-254/): five native pairs, preserved family faces, contextual next inquiry, legible original-image close and usable quantity comparison.\n'
s=s[:pos]+addition+s[pos:];write(name,s)
name='docs/reviews/v08/README.md';s=(R/name).read_text().replace('Latest integrated candidates and sealed reviews250–255','Latest integrated candidates and sealed reviews250–257')
anchor='- [Independent-copy scope correction]'
pos=s.index(anchor)
addition='- [MANRI, Stillwork and Morrow254](ordinary-polish-254/): five matched native pairs, nine-file integration and complete working records.\n- [Borrowed256 complete reservation history](borrowed-refinement-256/): three matched native pairs,69 business-data comparisons and the previous-name rendering addendum.\n- [Atlas257 independent Today refinement](actual-refinement-257/HANDOFF.md):56px released, complete native cold/offline/restore lifecycle and unchanged save logic.\n'
s=s[:pos]+addition+s[pos:];write(name,s)
(E/'final-candidate-public-status.json').write_text(json.dumps({'complete':True,'changed':changed,'currentPairs':503,'sealedReviewsUnchanged':True,'integratedCandidates':[246,249,253,254,255,256,257]},indent=2)+'\n')
print(json.dumps({'complete':True,'changed':changed,'currentPairs':503}))
