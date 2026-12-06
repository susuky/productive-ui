ip=new('candidate-import','http://127.0.0.1:21564');ip.context.grant_permissions(['clipboard-read','clipboard-write'])
snap(ip,'candidate-import-empty');ip.get_by_role('button',name='設定',exact=True).click()
with ip.expect_file_chooser() as fc:ip.get_by_role('button',name='匯入檔案',exact=True).click()
fc.value.set_files(str(EV/'native/candidate-before-import.zip'));ip.wait_for_timeout(1800);snap(ip,'candidate-import-complete');ip.keyboard.press('Escape')
export_workspace(ip,EV/'native/candidate-after-import.zip')
candidate_import={}
for name,item in candidate_cases.items():
    ip.goto(item['url'].replace(':21562',':21564'));ip.wait_for_timeout(900)
    reading=read_editable(ip);copied=copy_to_external(ip,'candidate-import-'+name+'-copy',item['input'])
    candidate_import[name]={'input':item['input'],'editor':reading,'copy':copied,'editorEqual':reading['editableText']==item['input'],'copyEqual':copied['equal']}
    snap(ip,'candidate-import-'+name+'-editor')
for name,item in v2_edits.items():
    ip.goto('http://127.0.0.1:21564/?note='+item['id']);ip.wait_for_timeout(900);reading=read_editable(ip)
    candidate_import[name]={'expected':item['expected'],'editor':reading,'editorEqual':reading['editableText']==item['expected'],'existingBlockIdsPreserved':set(item['before']['blockIds'])<=set(reading['blockIds'])}
    snap(ip,'candidate-import-'+name+'-edit')
adjacent_results=json.loads((EV/'adjacent-results.json').read_text())
for name,item in adjacent_results['final'].items():
    ip.goto(item['url'].replace(':21562',':21564'));ip.wait_for_timeout(900)
    actual=ip.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
    candidate_import['adjacent-'+name]={'beforeEditorText':item['actual'],'editorText':actual,'editorEqual':actual==item['actual'],'editorHTML':ip.get_by_role('textbox',name='筆記內容',exact=True).inner_html()}
    snap(ip,'candidate-import-adjacent-'+name)
valid_formula_result=json.loads((EV/'valid-formula-result.json').read_text())
ip.goto(valid_formula_result['url'].replace(':21562',':21564'));ip.wait_for_timeout(900)
candidate_import['valid-formula']={'input':valid_formula_result['input'],'beforeEditorText':valid_formula_result['actual'],'editorText':ip.get_by_role('textbox',name='筆記內容',exact=True).inner_text(),'katexErrors':ip.locator('.katex-error').count()}
snap(ip,'candidate-import-valid-formula')
ip.goto('http://127.0.0.1:21564/?note='+canvas_id);ip.wait_for_timeout(1100);snap(ip,'candidate-import-canvas-desktop')
ip.set_viewport_size({'width':320,'height':640});snap(ip,'candidate-import-canvas-phone');ip.set_viewport_size({'width':1440,'height':1000})
(EV/'candidate-import-results.json').write_text(json.dumps(candidate_import,ensure_ascii=False,indent=2))
export_workspace(ip,EV/'native/candidate-after-ui.zip')
print('CANDIDATE IMPORT',[(k,v.get('editorEqual'),v.get('copyEqual'),v.get('existingBlockIdsPreserved'),v.get('katexErrors')) for k,v in candidate_import.items()])
