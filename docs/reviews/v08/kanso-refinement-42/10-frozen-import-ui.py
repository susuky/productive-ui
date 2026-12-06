ip=new('frozen-import-final','http://127.0.0.1:21564')
snap(ip,'frozen-import-01-empty')
ip.get_by_role('button',name='設定',exact=True).click()
with ip.expect_file_chooser() as fc:ip.get_by_role('button',name='匯入檔案',exact=True).click()
fc.value.set_files(str(EV/'native/frozen-before-import.zip'));ip.wait_for_timeout(1800)
snap(ip,'frozen-import-02-complete');ip.keyboard.press('Escape')
export_workspace(ip,EV/'native/frozen-after-import.zip')
import_ui={}
for name,item in final_notes.items():
    ip.goto(item['url'].replace(':21562',':21564'));ip.wait_for_timeout(1000)
    actual=ip.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
    import_ui[name]={'input':item['input'],'before':item['actual'],'afterImport':actual,'equal':actual==item['input']}
    snap(ip,'frozen-import-'+name)
for name,item in adjacent_results['final'].items():
    ip.goto(item['url'].replace(':21562',':21564'));ip.wait_for_timeout(1100)
    actual=ip.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
    import_ui['adjacent-'+name]={'before':item['actual'],'afterImport':actual,'equal':actual==item['actual'],'editorHTML':ip.get_by_role('textbox',name='筆記內容',exact=True).inner_html()}
    snap(ip,'frozen-import-adjacent-'+name)
ip.goto(typed_result['url'].replace(':21562',':21564'));ip.wait_for_timeout(900)
actual=ip.get_by_role('textbox',name='筆記內容',exact=True).inner_text()
import_ui['middle-typed']={'input':middle_expected,'afterImport':actual,'equal':actual==middle_expected}
ip.goto('http://127.0.0.1:21564/?note='+canvas_id);ip.wait_for_timeout(1400);snap(ip,'frozen-import-canvas-desktop')
(EV/'frozen-native-import-ui-comparison.json').write_text(json.dumps(import_ui,ensure_ascii=False,indent=2))
print('IMPORT UI',[(k,v['equal']) for k,v in import_ui.items()])

ip.goto(valid_formula_result['url'].replace(':21562',':21564'));ip.wait_for_timeout(1000);snap(ip,'frozen-import-valid-formula');valid_formula_import={'input':formula_valid,'beforeEditorText':valid_formula_result['actual'],'afterEditorText':ip.get_by_role('textbox',name='筆記內容',exact=True).inner_text(),'katexErrors':ip.locator('.katex-error').count(),'editorHTML':ip.get_by_role('textbox',name='筆記內容',exact=True).inner_html()};valid_formula_import['editorTextEqual']=valid_formula_import['beforeEditorText']==valid_formula_import['afterEditorText'];(EV/'frozen-valid-formula-import.json').write_text(json.dumps(valid_formula_import,ensure_ascii=False,indent=2));print('FROZEN FORMULA',valid_formula_import['editorTextEqual'],valid_formula_import['katexErrors'])
