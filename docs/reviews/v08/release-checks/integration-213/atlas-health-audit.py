audit_source=(ROOT/'skills/productive-ui/scripts/audit-interface.mjs').read_text().replace('export function auditInterface','function auditInterface',1)
assert '\nexport ' not in audit_source
audit_results=[]
def audit_current(page,label):
 custom=page.evaluate('() => {'+audit_source+'\nreturn auditInterface({root:"body"});}')
 page.add_script_tag(path=str(ROOT/'node_modules/axe-core/axe.min.js'))
 axe=page.evaluate('''async()=>await axe.run(document.body,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}})''')
 (EV/(label+'-audit.json')).write_text(json.dumps(custom,ensure_ascii=False,indent=2))
 (EV/(label+'-axe.json')).write_text(json.dumps(axe,ensure_ascii=False,indent=2))
 info={'state':label,'findings':custom.get('findings',[]),'axeViolations':len(axe['violations']),'axeIncomplete':len(axe['incomplete']),'viewport':page.viewport_size,'width':page.evaluate('document.documentElement.scrollWidth'),'dailyScores':page.locator('[data-health-ring]').all_inner_texts(),'restingHeartRate':page.locator('[data-overview-metric=rhr]').all_inner_texts(),'missingScoreNames':page.locator('[data-health-ring][aria-label*="No data"]').count(),'emptyStressTiles':page.locator('.today-monitor-stress').count()}
 audit_results.append(info);print('ATLAS_HEALTH_AUDIT',json.dumps(info,ensure_ascii=False),flush=True)
 return info
for label,width,height in [('390',390,844),('320',320,700),('desktop',1440,900)]:
 pageh.set_viewport_size({'width':width,'height':height});pageh.evaluate('window.scrollTo(0,0)')
 shot('populated-health-after-'+label,pageh)
 result=audit_current(pageh,'populated-health-'+label)
 assert not result['findings'] and not result['axeViolations'] and not result['missingScoreNames'] and not result['emptyStressTiles']
 assert result['width']<=width
pageh.set_viewport_size({'width':320,'height':700})
text2=pageh.evaluate('''() => {
 const values=[...document.body.querySelectorAll('*')].filter(e=>e instanceof HTMLElement).map(e=>({e,font:parseFloat(getComputedStyle(e).fontSize),line:parseFloat(getComputedStyle(e).lineHeight)}));
 for(const x of values){x.e.style.fontSize=(x.font*2)+'px';if(Number.isFinite(x.line))x.e.style.lineHeight=(x.line*2)+'px'}
 return {root:getComputedStyle(document.documentElement).fontSize,count:values.length,mismatches:values.filter(x=>Math.abs(parseFloat(getComputedStyle(x.e).fontSize)-x.font*2)>.05).length};
}''')
assert text2['root']=='16px' and text2['mismatches']==0
pageh.evaluate('window.scrollTo(0,0)')
shot('populated-health-after-text2-320',pageh)
result=audit_current(pageh,'populated-health-text2-320')
assert not result['findings'] and not result['axeViolations'] and result['width']<=320
(EV/'populated-health-proof.json').write_text(json.dumps({'entry':'index-D3Ba9NyV.js','complete':True,'actualNativeInputs':{'restingHeartRate':54,'sleepStart':'2026-12-06T23:00','sleepEnd':'2026-12-07T07:00','awakeMinutes':20,'sleepQuality':8},'displayedScore':96,'freshBrowserFromExistingSignedInCookies':True,'otherLocalStateRestored':False,'text2':text2,'states':audit_results},ensure_ascii=False,indent=2))
pageh.reload()
pageh.locator('[data-health-ring=sleep]').wait_for()
print('ATLAS_POPULATED_PROOF_COMPLETE',flush=True)
