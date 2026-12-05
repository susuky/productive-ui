exec((E/'input-trace.py').read_text(),globals())
exec((E/'real-input.py').read_text(),globals())
exec((E/'font-css-helper.py').read_text(),globals())

def save_and_capture(p,label,record=False,block_index=1,set_number=3,weight='52.5',reps='12'):
    p.reload();p.get_by_role('button',name='當日筆記與訓練設定',exact=True).wait_for()
    if block_index==1:p.get_by_role('button',name='3 / 4 已記錄',exact=True).click()
    handler=trace_start(p,label)
    p.get_by_role('button',name='當日筆記與訓練設定',exact=True).click()
    d=p.locator('dialog[open]').last
    assert d.locator('input[name=name]').input_value()==original_title
    assert d.locator('textarea[name=note]').input_value()==original_note
    d.get_by_role('button',name='儲存',exact=True).click();d.wait_for(state='hidden')
    p.evaluate("window.__traceMark('settings-actually-closed')")
    rb=p.locator('.routine-block').nth(block_index)
    w=rb.locator('tbody').nth(set_number-1).locator('input[name=weight]')
    r=rb.locator('tbody').nth(set_number-1).locator('input[name=reps]')
    entry={'weight':real_input(p,w,weight),'reps':real_input(p,r,reps)}
    p.evaluate("window.__traceMark('before-immediate-save')")
    if record:rb.get_by_role('button',name=f'記錄第 {set_number} 組',exact=True).click()
    p.get_by_role('button',name='儲存訓練',exact=True).click()
    for i in range(60):
        p.wait_for_timeout(200)
        ops=[op for req in trace_requests for op in req['body']]
        if any(o.get('kind')=='sets' and str(o.get('data',{}).get('weightKg'))==weight and str(o.get('data',{}).get('reps'))==reps for o in ops):break
    trace_save(p,label)
    p.remove_listener('request',handler)
    snap(label,p)
    (E/(label+'-input-confirmation.json')).write_text(json.dumps(entry,ensure_ascii=False,indent=2))
    emit({'label':label,'setOperations':[{k:o.get(k) for k in ['kind','entityId','data']} for o in ops if o.get('kind')=='sets']})

save_and_capture(a,'atlas22-same-data-real-keys')
save_and_capture(a,'atlas22-new-data-real-keys',record=True,block_index=2,set_number=1,weight='20.5',reps='9')
