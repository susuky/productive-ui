"""Focused rendered and native axe checks for the three changed Stillwork surfaces."""
from pathlib import Path
exec((Path(__file__).with_name('benchmark.py')).read_text().split('contexts=[]')[0])
AUDIT=[]
audit_source=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text()
audit_fn=audit_source[audit_source.index('export function auditInterface'):].replace('export ','',1)
meter_source=(ROOT/'skills/productive-ui/scripts/measure-workspace.mjs').read_text()
meter_fn=meter_source[meter_source.index('export function measureWorkspace'):].replace('export ','',1)
def audit(p,label,root,selectors):
    p.add_script_tag(path=str(ROOT/'node_modules/axe-core/axe.min.js'))
    simple=p.evaluate(audit_fn,{'root':root})
    independent=p.evaluate("""async selector=>await axe.run(document.querySelector(selector),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})""",root)
    controls=[]
    for selector in selectors:
        if p.locator(selector).count():
            controls.append({'selector':selector,'geometry':p.evaluate(meter_fn,{'workspace':selector}),'computed':p.locator(selector).evaluate('(el)=>({fontSize:getComputedStyle(el).fontSize,lineHeight:getComputedStyle(el).lineHeight})')})
    entry={'label':label,'auditInterface':simple,'axe':independent,'controls':controls}
    AUDIT.append(entry);dump('audit-'+label+'.json',entry)
    print('AUDIT',label,'findings',len(simple.get('findings',[])),'axe',[(v['id'],len(v['nodes'])) for v in independent['violations']],flush=True)
with sync_playwright() as pw:
    ctx,p=persistent(pw,'audit')
    try:
        p.goto(AFTER,wait_until='networkidle')
        audit(p,'empty-desktop','body',['#inbox-start-form','.entry-name input','.entry-subject input','.entry-message textarea','.entry-submit button'])
        screenshot(p,'after-empty-desktop')
        p.set_viewport_size({'width':390,'height':480})
        scale(p,'audit-empty-short-fixed-root')
        audit(p,'empty-short-fixed-root','body',['.entry-name input','.entry-email input','.entry-subject input'])
        restore(p)
        p.set_viewport_size({'width':1440,'height':1000})
        with_root=p.evaluate(enlarge_fn,{'factor':2,'includeRoot':True});dump('empty-desktop-with-root-text2x.json',with_root)
        screenshot(p,'after-empty-desktop-with-root-text2x')
        audit(p,'empty-desktop-with-root','body',['.entry-name input','.entry-subject input'])
        restore(p)
        import_native(p,EVID/'after-linked-native.json');p.wait_for_timeout(4300)
        screenshot(p,'after-populated-desktop')
        audit(p,'conversation-desktop','body',['#view-contact','#jump-reply','.thread-actions>summary'])
        open_note(p);screenshot(p,'after-document-desktop')
        for width,height,label in [(320,800,'320'),(390,480,'390-short')]:
            p.set_viewport_size({'width':width,'height':height});open_ticket(p)
            scale(p,'audit-contact-'+label);screenshot(p,'after-contact-'+label+'-text2x')
            audit(p,'contact-header-'+label,'.thread-top',['#view-contact','#jump-reply','.thread-actions>summary'])
            p.locator('#view-contact').click()
            observe(p,'audit-contact-open-'+label)
            scale(p,'audit-identity-'+label)
            screenshot(p,'after-identity-'+label+'-text2x')
            audit(p,'identity-'+label,'#contact-dialog',['#contact-name','#contact-email','.contact-close'])
            assert p.locator('.contact-close').is_visible()
            before_close=p.evaluate(meter_fn,{'workspace':'.contact-close'})
            assert before_close['workspace']['fullyWithinClip'],before_close
            p.locator('.contact-close').click()
            assert p.evaluate('document.activeElement.id')=='view-contact'
            restore(p)
            open_note(p)
            screenshot(p,'after-document-'+label)
            scale(p,'audit-document-'+label);screenshot(p,'after-document-'+label+'-text2x')
            p.get_by_label('Document actions',exact=True).click()
            observe(p,'audit-document-menu-'+label);scale(p,'audit-document-menu-'+label)
            audit(p,'document-menu-'+label,'.notes-data-menu',['#open-linked-conversation','#unlink-conversation','#delete-note'])
            screenshot(p,'after-document-menu-'+label+'-text2x')
            p.locator('#open-linked-conversation').click()
            observe(p,'audit-linked-return-'+label);scale(p,'audit-linked-return-'+label)
            assert p.locator('.original-message').inner_text()==SOURCE['workspace']['tickets'][0]['body']
            restore(p)
        p.set_viewport_size({'width':390,'height':480});open_ticket(p)
        root_scale=p.evaluate(enlarge_fn,{'factor':2,'includeRoot':True});dump('contact-short-with-root-text2x.json',root_scale)
        p.locator('#view-contact').click()
        root_scale=p.evaluate(enlarge_fn,{'factor':2,'includeRoot':True});dump('identity-short-with-root-text2x.json',root_scale)
        screenshot(p,'after-identity-390-short-with-root-text2x')
        audit(p,'identity-short-with-root','#contact-dialog',['#contact-name','.contact-close'])
        p.locator('.contact-close').click();restore(p)
        assert not RESULT['pageErrors'],RESULT['pageErrors']
    finally:ctx.close()
dump('audit-summary.json',{'states':len(AUDIT),'axeViolations':[{'state':v['label'],'violations':[{'id':i['id'],'nodes':len(i['nodes'])} for i in v['axe']['violations']]} for v in AUDIT],'auditInterface':[{'state':v['label'],'findings':v['auditInterface'].get('findings',[]),'manual':v['auditInterface'].get('manual',[])} for v in AUDIT]})
print('STILLWORK65_AUDIT_FINISHED',flush=True)
