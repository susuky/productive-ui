import json,sys,os,glob,pathlib,datetime,xml.etree.ElementTree as ET
from pathlib import Path
d,a=Path(os.environ['D']),Path(os.environ['A'])
def read(f):return json.loads(f.read_text())
def write(f,v):f.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def trace(dir):return [json.loads(l) for l in (dir/'trace.jsonl').read_text().splitlines()]
def svg(f):
 tree=ET.parse(f).getroot()
 return {'file':str(f.relative_to(d)),'size':[tree.get('width'),tree.get('height')],'viewBox':tree.get('viewBox'),'nodes':[{'tag':node.tag.split('}')[-1],**node.attrib,**({'text':node.text} if node.text else {})} for node in tree.iter() if node.get('id')]}
def styles(directory,names):return {name:[e[2] for e in read(directory/(name+'.json'))['elements']] for name in names.split()}
def dims(directory):return read(directory/'browser.json')
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
host={'requested_model':'gpt-6.3-astra','requested_effort':'max','runtimeModelReceipt':None,'actualTokens':None,'costUSD':None}
S={'at':stamp,'entry':'../reviewed-v31/site/index.html','preliminary':'preliminary.json','host':host,'verdict':'needs_changes','studies':[],'first_run':{},'input':'Desktop natural keys + pointer, 390 and 320 emulated touch taps and touch drags. Chromium select popup via Home, ArrowDown, Enter after touch; typed text by keyboard. Browser filechooser.setFiles only for actual opened file input. localhost FSA via Xvfb and xdotool native dialogs, no picker replacement.','input_svg':svg(d/'sapphire.svg')}
for i in range(3):
 p=d/f'pier{i}';f=d/f'pier{i}-fresh';n=d/('os-run' if not i else f'os-phone{i}');nf=Path(str(n)+'-fresh')
 normal=d/('save-alone0' if not i else f'save-normal{i}');nativeOut=n/('channel.svg' if not i else f'beacon{i}.svg')
 group={'index':i,'browser':dims(p),'file_input':{'directory':p.name,'swatch_json':read(p/f'swatches-Jetty {i}.json'),'saved_palette':str((p/f'swatches-Jetty {i}.json').relative_to(d)),'operations':styles(p,'opened multi multi-undo multi-redo multi-baseline-undo single single-undo single-redo'),'download':svg(p/'artwork-sapphire.svg'),'ordinary_save':svg(normal/'ordinary-sapphire.svg'),'downloads':[r[2] for r in trace(p) if r[1]=='download'],'palette_after_full_reload':[r[3][5] for r in trace(p) if r[1:3]==['frame','stored-palette']],'fresh_browser':{'directory':f.name,'imported_palette':[r[3][5] for r in trace(f) if r[1:3]==['frame','imported']],'operations':styles(f,'reopened new-edit new-edit-undo new-edit-redo restore-undo draw draw-undo draw-redo')}}}
 names='open-data red undo redo cancel-open-data undo-post-open-cancel redo-post-open-cancel cancel-save-data undo-post-save-cancel redo-post-save-cancel save-data' if not i else 'open-data fill initial-undo initial-redo cancel-open-data post-open-cancel-undo post-open-cancel-redo cancel-save-data post-save-cancel-undo post-save-cancel-redo save-data'
 fresh='reopen-data edit undo redo restored' if not i else 'reopen-data new-color new-color-undo new-color-redo restore-undo'
 group['native']={'directory':n.name,'browser':dims(n),'os_dialogs':[[r[1],[w[1] for w in r[2]]] for x in [n,nf] for r in trace(x) if r[1].endswith('-picker')],'travels':[[r[2],r[3],r[4][1]] for r in trace(n) if r[1]=='travel'],'operations':styles(n,names),'saved_file':svg(nativeOut),'fresh_browser':{'directory':nf.name,'operations':styles(nf,fresh)}}
 group['storage_exit']=read(d/f'decline-{i}'/'readback.json')
 S['studies'].append(group)
S['first_run']['button_matrix']=[read(f) for f in sorted(d.glob('activate-*/state.json'))]
S['first_run']['focus_paths']={str(i):[r[3][-1][1] for r in trace(d/f'scout{i}') if r[1]=='active'][:11] for i in range(3)}
S['first_run']['preference_matrix']=[read(f) for f in sorted(d.glob('remember-*/choice.json'))]
S['first_run']['separate_profile_restarts']=read(d/'restarts.json')
S['first_run']['upstream_control']=[read(f) for f in sorted(d.glob('upstream-*/choice.json'))]
S['short_viewport']={name:read(d/'viewport-pan'/(name+'-space.json')) for name in ['before','opened','pan','pointer','applied','final']}
S['issues']=[
 {'id':'SVG-1','severity':'major','observed':'No local storage 後按 Save 仍寫入 svgedit-default-palettes 並於重新整理載入。','source':'src/editor/panels/PaletteLibrary.js 43, 310–318, 329–345','evidence':'decline-{0,1,2}/readback.json'},
 {'id':'SVG-2','severity':'major interaction','observed':'320×480 展開色盤上移 75 px，矩形與圓只有約 10 和 12 px 外露，選取中心會觸及工具列區。','source':'src/editor/panels/PaletteLibrary.js 124–137','evidence':'palette2/、viewport-{pan,preselect,recover}/、pier2/','workaround':'手掌、下拖 75 px、選取。兩次點按、一次拖曳。'},
 {'id':'SVG-3','severity':'inherited behavior','observed':'前兩選項關閉 Remember 後，重新整理、新分頁與重啟仍略過詢問。第三項勾選使用 URL 記憶。','source':'src/editor/extensions/ext-storage/ext-storage.js 113–146, 240–256','evidence':'remember-*、upstream-*、restarts.json'},
 {'id':'SVG-4','severity':'input cost','observed':'桌面原生選單開啟時焦點已位於 New Image，第一次 ArrowDown 留在同項，第二次才往 Open。','evidence':'os-run/trace.jsonl'}]
S['exceptions']=['首次 320 中心點落入頂列，原始失敗留在 palette2。觸控可見部分 y65 的成功重測留在 pier2。','os-scout 的 Xvfb 焦點先留在 Chrome，操作系統視窗後以 xdotool windowfocus 再完成。','palette* 初次重整被測試端拒絕 beforeunload，pier* 在實際詢問接受後重測。','三尺寸同一瀏覽器並發的 save-normal0 有一次等 filechooser 逾時；單獨 save-alone0、pier0 與 os-run 均成功。','原生選項彈層的 Playwright 點按無法直接選中，手機使用觸控開啟、原生鍵盤選取。']
write(d/'results.json',S)
A={'at':stamp,'entry':'docs/arena/index.html','root':'docs/','host':host,'preliminary':'preliminary.json','verdict':'requested_flows_pass_with_default_state_issue','input':'Desktop Tab / Shift+Tab / Enter. Phone emulation with touch taps and swipes. Native selects opened by touch and chosen by Home, typed prefix and Enter. No scripted scroll or product state mutation.','browsers':[dims(a/f'journey-{i}-rec') for i in range(3)],'journeys':[read(f) for f in sorted(a.glob('journey-*/summary.json'))],'opened_destinations':[read(f) for f in sorted(a.glob('destinations-*/summary.json'))],'untouched_defaults':[read(a/f'defaults-{i}'/'readback.json') for i in range(3)],'task_skill_changes':{},'clipboard':[]}
for i in range(3):
 n='keyboard-final-0' if not i else f'changes-{i}'
 A['task_skill_changes'][i]=read(a/n/'steps.json')
 for q in [n,*[f'journey-{i}-{kind}' for kind in ['image','rec','svg','empty','raw','no-skill']],*[f'destinations-{i}-{kind}' for kind in ['h32','h03','f03']],f'direct-blank-{i}']:
  for f in sorted((a/q).glob('*-copy.json')):
   c=read(f);A['clipboard'].append({'file':str(f.relative_to(a)),'matches_display':c['clip']==c['shown'][0],'copied':c['clip']})
A['observations']=['Run 中有更改條件的情形可重整保留。預設 Queue repair + No skill 從未變更時導到 ?view=results，不帶 run、task 或 arm，和歷史總覽同一 URL，重整首屏不穩定。','桌面 10 Tab 進 Run，Copy 後 Shift+Tab 7 次回 Results，Run 回返 1 Shift+Tab，Prepare 1 Tab。手機入口均可直接點。','手機測試的頁面操作使用觸控，原生下拉選項使用鍵盤。','初次 changes-0 嘗試從 Copy 連續往前 Tab 超過 14 步，改 Shift+Tab 2 次。keyboard-changes-0 在 Prepare 跳轉時讀取舊頁面中斷，keyboard-final-0 等新頁面載入後完成。']
write(a/'results.json',A)
print('studies',len(S['studies']),'choices',len(S['first_run']['preference_matrix']),'upstream',len(S['first_run']['upstream_control']),'journeys',len(A['journeys']),'links',sum(len(r['links']) for r in A['opened_destinations']),'clipboard',len(A['clipboard']),sum(c['matches_display'] for c in A['clipboard']))
for idx in S['studies']:
 print(idx['index'],idx['file_input']['palette_after_full_reload'],idx['file_input']['fresh_browser']['imported_palette'],len(idx['native']['os_dialogs']),idx['native']['saved_file']['nodes'][0]['fill'],idx['file_input']['ordinary_save']['nodes'][1]['fill'])
print(S['first_run']['focus_paths'])
