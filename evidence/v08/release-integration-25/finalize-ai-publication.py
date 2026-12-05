from pathlib import Path
import json,re,shutil
pui=Path('/home/nvidia/ping/productive-ui');repo=Path('/home/nvidia/ping/ai-discoverability')
out=repo/'examples/productive-ui/publication-24'
shutil.copy2(pui/'docs/discoverability/published/google-ui-followup-20261205-25.json',out/'google-ui-followup-20261205-25.json')
body="""# Publication 24: an image link that still pointed to the preview

Productive UI's full-size case image action still pointed to127.0.0.1 after browser prerendering. The repair keeps its relative image destination before serializing the page. AI Discoverability now reports local_preview_link when public HTML contains a localhost or loopback anchor. Local preview audits keep their legitimate local links.

| Observation | Result |
|---|---|
| Original committed case HTML |1 local-preview image link |
| Actual public case response |0 local-preview links |
| Current public audit |18 maintained pages;0 findings in the audited fields |
| Test suite |16 tests passed |
| Changed-URL provider receipt |7 URLs;IndexNow HTTP200 received |
| Actual Google productive-ui query |Traffic verification;rank unobserved |

## Matched case and working implementation

The [comparison](local-preview-comparison.json) applies the same parser to the exact publication HTML at30618517 and the actual public HTTP200 response after9ac80506. The original [before HTML](cases-before.html) and [after HTML](cases-after.html) are retained. The full-size destination now resolves under https://susuky.github.io/productive-ui/assets/. Productive UI separately records its operated static page and interactive case controls.

The detector reports loopback and unspecified-address targets without requesting those external URLs. It preserves relative deployment links and accepts local links in a local preview. The [16-test run](tests.txt) includes the original real-HTTP failure tests and the new public-origin/local-preview cases.

- [Actual18-page audit](live-audit.json) and [readable findings](live-audit.md)
- [Public release and per-page metadata](release-9ac805.json)
- [Seven changed URLs and actual provider response](indexnow-response-9ac805.json)
- [Implementation record](audit-change.json)

The release receipt also preserves its original product Check failure: note-search contrast4.17. The separate Home27 candidate repairs that UI finding and retains the failed run. This case's HTTP observations and link comparison remain attached to9ac80506.

## Actual search observation

The [latest direct Google observation](google-ui-followup-20261205-25.json) used the unquoted query productive-ui, hl=en, gl=tw and pws=0 in a fresh Chromium context. Google displayed traffic verification. No organic ranking or AI citation was observed. The [earlier observation](google-ui-followup-20261205-24.json) remains alongside it.

## Reproduce

    python3 skills/ai-discoverability/scripts/audit.py https://susuky.github.io/productive-ui/ --max-pages18 --output current.json --markdown current.md
    python3 -m unittest discover -s tests -v

The public site can advance. The captures retain the exact sources, response, coverage, conditions and time.
"""
for a,b in [('to127','to 127'),('|1 ','| 1 '),('|0 ','| 0 '),('|18 ','| 18 '),(';0 ','; 0 '),('|16 ','| 16 '),('|7 ','| 7 '),(';IndexNow','; IndexNow'),('HTTP200','HTTP 200'),(';rank','; rank'),('at306','at 306'),('after9ac','after 9ac'),('Actual18','Actual 18'),('contrast4.17','contrast 4.17'),('Home27','Home 27'),('to9ac','to 9ac'),('--max-pages18','--max-pages 18')]:body=body.replace(a,b)
(out/'README.md').write_text(body)
p=repo/'examples/productive-ui/README.md';text=p.read_text()
text=re.sub(r'^\*\*Latest observation:\*\*.*$', '**Latest observation:** [18 live pages, a repaired preview-only image link,16 passing tests and actual Google/IndexNow observations](publication-24/README.md).',text,count=1,flags=re.M)
p.write_text(text.replace('link,16','link, 16'))
p=repo/'README.md';text=p.read_text()
old=next(line for line in text.splitlines() if line.startswith('The [productive-ui live release]'))
new='The [Productive UI live case](examples/productive-ui/README.md) retains its original baseline and every later observation. Its [latest implementation](examples/productive-ui/publication-24/README.md) repairs an actual preview-only image link, verifies18 public pages and records16 passing tests. The original bounded crawl changed from15 findings to5; those historical reports and the eight-result Google inspections remain intact.'
for a,b in [('verifies18','verifies 18'),('records16','records 16'),('from15','from 15'),('to5;','to 5;')]:new=new.replace(a,b)
text=text.replace(old,new,1)
old=next(line for line in text.splitlines() if 'latest live Productive UI submission' in line)
new='The response report records HTTP200 as received and HTTP202 as received with ownership validation pending. Add --dry-run to prepare the request without sending it. The [provider instructions](skills/ai-discoverability/references/providers.md) describe deployment and scope. The [latest actual Productive UI receipt](examples/productive-ui/publication-24/indexnow-response-9ac805.json) is HTTP200 for seven changed URLs. Earlier responses remain in the case record.'
text=text.replace(old,new.replace('HTTP200','HTTP 200').replace('HTTP202','HTTP 202'),1);p.write_text(text)
p=repo/'README.zh-TW.md';lines=p.read_text().splitlines()
for i,line in enumerate(lines):
 if line.startswith('另外附上 [productive-ui'):
  lines[i]='[Productive UI 正式網站案例](examples/productive-ui/README.md)保留原始基線、每輪實際修改、發布與搜尋觀察。最新版本檢查 18 個主要頁面，並修掉由本機預覽網址造成的公開圖片連結問題。'
 elif line.startswith('[Productive UI 的完整案例]'):
  lines[i]='原始案例保留相同 12 頁預算下由 15 項降至 5 項的稽核結果、完整涵蓋範圍，以及兩個固定查詢各 8 筆自然搜尋結果的歷史觀察。'
 elif line.startswith('[Productive UI 十六頁公開版本]'):
  lines[i]='[最新 18 頁公開案例](examples/productive-ui/publication-24/README.md)提供真實修正前後 HTML：本機圖片連結 1→0；新檢查器的 16 項測試全部通過。七個實際變更網址收到 IndexNow HTTP 200 回執。最新直接 Google 品牌查詢仍顯示流量驗證頁，沒有可用的自然排名。'
 elif line.startswith('回應紀錄將 HTTP 200'):
  lines[i]='回應紀錄將 HTTP 200 記為已接收、HTTP 202 記為已接收且等待所有權驗證。加上 --dry-run 可以檢查提交範圍。[部署與範圍說明](skills/ai-discoverability/references/providers.md)與[最新實際回執](examples/productive-ui/publication-24/indexnow-response-9ac805.json)可直接檢查；原始 13 個 URL 的 202 回應及之後每輪回應都保留在案例紀錄。'
p.write_text('\n'.join(lines)+'\n')
print('AI_PUBLICATION24_DOCUMENTED')
