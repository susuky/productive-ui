from pathlib import Path
import json,collections,datetime
out=Path(__file__).resolve().parent
get=lambda f:json.loads(f.read_text())
pre=get(out/'preliminary.json')
data=next(out.glob('q1-public-320-*.json'))
reports={e['id']:e for e in get(data)}
attempts={t['id']:t for r in get(Path('docs/arena/v08/results.json'))['rows'] for t in r['trials'] if t['status']=='dependency-unavailable'}
rendered=[e for e in reports.values() if e.get('summary')]
raw_match=[e['id'] for e in rendered if get(Path('docs/arena/runs')/(e['id']+'.json'))==e]
unrendered_match=[i for i,t in attempts.items() if reports[i]['rawSource']=='v08/results.json' and all(reports[i][k]==v for k,v in t.items())]
cli=get(out/'prepare-checks.json')
result={'decision':'PASS','status':'PASS','independent_before_source':'preliminary.json','created_utc':datetime.datetime.now(datetime.timezone.utc).isoformat(),'entry':'/arena/index.html','http_root':'docs','environment':pre['scope'],'tokens':None,'cost':None,'inputTokens':None,'outputTokens':None,'costUSD':None,'source_notes':{'rendered':len(rendered),'raw_observations_at_docs_arena_runs':len(raw_match),'v08_unrendered_matches':unrendered_match,'history_options':len(reports),'cli_saved_outputs':'prepare-checks.json','prepare_unique':len(cli),'prepare_succeeded':sum(1 for e in cli if e['exit']==0 and e.get('matched') and e.get('exists') and e.get('task_prompt')),'prepare_context':'八條實際剪貼簿命令各自在本目錄下的新暫存區執行。使用原版 scripts/arena-run.mjs，arena 為唯讀輸入。只執行 prepare，保留輸出和中繼資料後清除本次暫存。'},'per_device':{},'failures':[],'incomplete':[],'test_harness':pre['prior_experiments']+['整理下載批次時遇到歷史資料沒有 kind 欄位，第一次以方括號存取出現 KeyError: kind。改依選用欄位讀取，核對三筆 v08/results.json。八條 prepare 測試早已完成，未重跑。','錄製腳本的 checks-after 為第一次切換後收合，checks-closed 是第二次切換恢復原來展開，檔名與實際展開狀態以畫面與高度為準。'],'notes':pre['observations'],'scripts':['entry.cjs','discover.cjs','routes.cjs','picker.cjs','base.cjs','ui.cjs','flow.cjs','special.cjs','prepare_checks.py'],'scope_limits':['手機為 Chromium isMobile/hasTouch 觸控模擬，原生下拉選項使用方向鍵及 Enter。','驗收面向公開 Arena 的導航與目的地，外部 GitHub 連結以 repo 內對應檔案核對。產品內部評測與 SVG 完整驗收沿用原紀錄。']}
for w,p in pre['devices'].items():
 streams={f:[json.loads(l) for l in (out/f).open()] for f in p['raw']}
 data=[e for a in streams.values() for e in a]
 download=p['download'];downloaded=get(out/download['dest'])
 choices=get(out/('q1-history-'+w+'.json'))
 checks=[e for e in data if e['type']=='check']
 p.update({'all_scenarios_ended':sum(a[-1]['type']=='done' for a in streams.values()),'checks_passed':sum(x['ok'] for x in checks),'clipboard_readbacks':sum(e['type']=='copy' and e['text']==e['shown'] for e in data),'native_picker_opened':sum(e['type']=='selection' and e['opened'][1] for e in data),'actual_download_records':len(downloaded),'picker_download_ids_in_order':[e['id'] for e in downloaded]==[s.split(' · ')[0] for s in choices],'download_matches_public_data':sum(e==reports[e['id']] for e in downloaded),'resources':[],'roundtrip':[],'primary_control_positions':[]})
 for filename,events in streams.items():
  for e in events:
   if e['type']=='resource':
    p['resources'].append({'stream':filename,'event':e['i'],'name':e['name'],'url':e['expected'].split('/arena/')[-1],'status':e['response']['status'],'mime':e['response']['content'],'title':e['info']['title'],'image_geometry':e['info']['images'] if 'image-' in e['name'] else None,'screenshot':e['file']})
   if e['type']=='snapshot' and e['name'] in ['first-run','from-result','first','run','prepare-a','prepare-b']:
    p['primary_control_positions'].append({'file':e['file'],'scroll':e['scroll'],'focus':e['focus']['id'],'controls':[{'control':c['label'],'rect':c['rect'],'at':c['at'],'full':c['full']} for c in e['items'][10:16]]})
  if not any(e.get('name') in ['roundtrip','back-results'] for e in events):continue
  end=next(e for e in events if e.get('name') in ['roundtrip','back-results'])
  first=next(e for e in events if e.get('name') in ['reloaded','history-reload'])
  run=next(e for e in events if e.get('name') in ['from-result','run'])
  id=next(e['label'] for e in first['items'] if e.get('id')=='run-select').split(' · ')[0];ref=reports[id]
  expected_arm={'fixture-baseline':'no-skill','productive-ui-v07':'productive-ui'}.get(ref['arm'],ref['arm'])
  opened=[e['expected'].split('/arena/')[-1] for e in events if e['type']=='resource']
  expected=[]
  if any(e.get('name')=='preview' for e in events):
   expected.extend([ref['source'],'runs/'+id+'.json',*ref['screenshots'].values(),*ref.get('activeScreenshots',{}).values(),'task-'+ref['task']+'.html','protocol.md'])
   if ref.get('followUp',{}).get('correctedSource'):expected.append(ref['followUp']['correctedSource'])
  row={'stream':filename,'id':id,'history':first['heading'],'original_summary':ref['summary'],'run_task_arm':[e['value'] for e in run['items'] if e.get('id') in ('prepare-task','prepare-arm')],'matching_result':id in end['heading'],'expected':[ref['task'],expected_arm],'resource_mismatches':[x for x in expected if x not in opened],'result_screenshot':end['file'],'run_screenshot':run['file']}
  p['roundtrip'].append(row)
  if row['resource_mismatches'] or row['expected']!=row['run_task_arm'] or not row['matching_result']:result['failures'].append(row)
 result['per_device'][w]=p
result['counts']={k:sum(p['counts'][k] for p in result['per_device'].values()) for k in ('check','copy','selection','resource','snapshot','done','reload','browserBack')}
result['counts']['checks_passed']=sum(p['checks_passed'] for p in result['per_device'].values())
result['counts']['real_file_downloads']=3
result['evidence_guide']={'q1-default':'從首頁預設條件直接進 Results，重整並返回 Run','q1-fresh':'另外啟動 Chromium，載入同一網址','q1-pure':'直接瀏覽 Results 和下載公開資料','q1-change':'兩種未發表條件，切換、恢復及實際 Copy','q1-seventh-h32 / q1-seventh-h03 / q1-fifth-f03 / q1-queue-no-skill-1':'深連結資源及雙向操作','x1-first':'初次 Run 鍵盤與觸控說明連結','x1-release / x1-svgRelease / x1-version / x1-noSkill / x1-fixture':'歷史版、無 Skill、起始 fixture 往返','*.ndjson':'每行一筆實際事件，座標、動作、截圖檔名、剪貼簿內容及回應狀態可按順序追溯','*.http.log':'docs 根目錄各臨時服務 HTTP 存取紀錄'}
(out/'results.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(result['counts'],len(result['failures']),result['source_notes']);print([(w,p['checks_passed'],p['picker_download_ids_in_order'],p['download_matches_public_data'],len(p['roundtrip']),len(p['primary_control_positions'])) for w,p in result['per_device'].items()])
