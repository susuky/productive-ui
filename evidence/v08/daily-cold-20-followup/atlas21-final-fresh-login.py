ca5=browser.new_context(viewport={'width':390,'height':640},locale='zh-TW',timezone_id='Asia/Taipei',accept_downloads=True,service_workers='allow');contexts.append(ca5)
assert ca5.storage_state()=={'cookies':[],'origins':[]}
a5=ca5.new_page();a5.set_default_timeout(15000);a5.clock.set_fixed_time(setup['at']);a5.goto(aurl)
a5.get_by_label('帳號',exact=True).fill(setup['name']);a5.get_by_label('密碼',exact=True).fill(setup['secret']);a5.get_by_role('button',name='登入',exact=True).click()
a5.get_by_role('button',name='繼續訓練',exact=True).click()
sh5=a5.locator('section.routine-block').filter(has=a5.get_by_role('button',name='分析 啞鈴肩推',exact=True))
vals=[sh5.get_by_label(label,exact=True).input_value() for label in ['第 5 組單手重量 kg','第 5 組次數','第 5 組 RPE']]
assert vals==['25.5','5','7.5']
sh5.get_by_role('button',name='編輯第 5 組',exact=True).click()
assert sh5.get_by_label('第 5 組筆記',exact=True).input_value()=='雨後復原第五組 / Restore the actual edited draft, 25.5 kg × 5.'
quietsnap(a5,'atlas21-final-fresh-login-undo-readback')
sh5.get_by_role('button',name='編輯第 5 組',exact=True).click()
sh5.get_by_role('button',name='3 / 5 已記錄',exact=True).click()
rapid=[sh5.get_by_label(label,exact=True).input_value() for label in ['第 3 組單手重量 kg','第 3 組次數','第 3 組 RPE']]
assert rapid==['24','6','9']
rr5=a5.locator('section.routine-block').filter(has=a5.get_by_role('button',name='分析 坐姿划船',exact=True))
rr5.get_by_role('button',name='3 / 4 已記錄',exact=True).click()
offline=[rr5.get_by_label(label,exact=True).input_value() for label in ['第 3 組總重量 kg','第 3 組次數','第 3 組 RPE']]
assert offline==['52','8','7']
a5.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
assert a5.get_by_label('訓練名稱（選填）',exact=True).input_value()==atitle
assert a5.locator('dialog[open] textarea[name=note]').input_value()==anote
a5.get_by_role('button',name='取消',exact=True).click()
result={'at':stamp(),'new_context_before_login':{'cookies':[],'origins':[]},'visible_login':True,'undo_restored_fifth':vals,'rapid_third':rapid,'offline_row':offline,'title_equal':True,'note_equal':True,'assets':a5.locator('script[src]').evaluate_all('es=>es.map(e=>e.src)')}
record('atlas21_final_fresh_login',result)
(E/'atlas21-final-fresh-login-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
a5.reload();a5.get_by_role('button',name='儲存訓練',exact=True).wait_for(state='visible')
matrix(a5,'atlas21-final-session')
print('ATLAS21_FINAL_FRESH_LOGIN_PASS',result)
