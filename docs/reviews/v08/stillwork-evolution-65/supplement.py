"""Focused proof for the first useful action, pending work and deletion history."""
from pathlib import Path
exec((Path(__file__).with_name('benchmark.py')).read_text().split('contexts=[]')[0])
RESULT['supplement']={}
with sync_playwright() as pw:
    for variant in ['a','b']:
        ctx,p=persistent(pw,'prototype-'+variant)
        try:
            p.goto(BEFORE,wait_until='networkidle')
            p.evaluate("() => {const f=document.querySelector('#inbox-start-form'),s=document.querySelector('.heading-actions button'),d=document.createElement('div');d.className='entry-submit';d.append(s);f.append(d)}")
            p.add_style_tag(content=(Path(__file__).with_name('entry-direction-'+variant+'.css')).read_text())
            for name,key in [('name','client_name'),('email','email'),('subject','subject'),('body','brief')]:
                p.locator('#inbox-start-form [name="'+name+'"]').fill(ORIGINAL[key])
            p.locator('#inbox-start-form button[type="submit"]').click()
            exported=export_workspace(p,'prototype-'+variant+'-native')
            t=exported['workspace']['tickets'][0]
            assert t['name']==ORIGINAL['client_name'] and t['body']==ORIGINAL['brief']
            RESULT['supplement']['prototype-'+variant]={'firstActionCompleted':True,'completeOriginal':True}
        finally:ctx.close()
    ctx,p=persistent(pw,'draft')
    try:
        p.goto(AFTER,wait_until='networkidle');import_native(p,EVID/'after-linked-native.json');open_note(p)
        saved=p.locator('#note-body').input_value()
        draft=saved+'\n\n交付前補記：以安確認了入口指示。Draft continues — 引き継ぎ。'
        p.locator('#note-body').fill(draft)
        draft_export=export_workspace(p,'pending-linked-draft-native')
        assert draft_export['workspace']['noteDrafts'][0]['conversationId']==1
        assert draft_export['workspace']['notes'][0]['body']==saved
    finally:ctx.close()
    ctx,p=persistent(pw,'draft-import')
    try:
        p.goto(AFTER,wait_until='networkidle');import_native(p,EVID/'pending-linked-draft-native.json');open_note(p)
        assert p.locator('#note-body').input_value()==draft
        imported_export=export_workspace(p,'pending-linked-draft-imported-native')
        expect_equal('pending-draft-all-fields',draft_export,imported_export,('$.exportedAt',))
        open_note(p);p.locator('#undo-edit').click()
        assert p.locator('#note-body').input_value()==saved
        undone=export_workspace(p,'pending-linked-draft-undone-native')
        assert not undone['workspace']['noteDrafts'] and undone['workspace']['notes'][0]['conversationId']==1
        RESULT['supplement']['draft']={'savedBaseline':saved,'completeDraft':draft,'nativeRoundtrip':True,'undoSavedBaseline':True,'relationshipRetained':True}
        open_note(p);p.get_by_label('Document actions',exact=True).click();p.locator('#delete-note').click()
        p.evaluate("() => {window.storage65=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('Test quota','QuotaExceededError')}}")
        p.locator('#toast button').click()
        screenshot(p,'delete-undo-failed-write')
        RESULT['supplement']['failedUndo']={'notice':p.locator('#toast').inner_text(),'retryVisible':p.locator('#toast button').count()==1}
        assert RESULT['supplement']['failedUndo']['retryVisible']
        p.evaluate('() => {Storage.prototype.setItem=window.storage65;delete window.storage65}')
        if p.locator('#toast button').count():
            p.locator('#toast button').click()
            assert p.locator('#note-body').input_value()==saved
            retried=export_workspace(p,'delete-undo-retry-native')
            expect_equal('delete-undo-retry-all-fields',undone,retried,('$.exportedAt',))
            RESULT['supplement']['failedUndo']['retryRestoredAllFields']=True
    finally:ctx.close()
    ctx,p=persistent(pw,'id-after-delete')
    try:
        p.goto(AFTER,wait_until='networkidle');import_native(p,EVID/'after-native-final.json');open_note(p,2)
        p.get_by_label('Document actions',exact=True).click();p.locator('#delete-note').click()
        p.reload(wait_until='networkidle')
        p.locator('#new-note').click()
        new_export=export_workspace(p,'created-after-delete-reload-native')
        new_id=new_export['workspace']['noteDrafts'][0]['id']
        RESULT['supplement']['newIdAfterDeleteReload']={'deletedId':2,'newId':new_id,'notReused':new_id!=2}
        assert new_id>2
    finally:ctx.close()
    ctx,p=persistent(pw,'comparison')
    try:
        p.goto('http://127.0.0.1:19544/reviews/v08/stillwork-evolution-65/composition-comparison.html',wait_until='networkidle')
        p.screenshot(path=str(REVIEW/'composition-thumbnails.png'))
    finally:ctx.close()
dump('supplement-'+RUN+'.json',RESULT)
dump('supplement-latest.json',RESULT)
print('STILLWORK65_SUPPLEMENT',json.dumps(RESULT['supplement'],ensure_ascii=False),flush=True)
