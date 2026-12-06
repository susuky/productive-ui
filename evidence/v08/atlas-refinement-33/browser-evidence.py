from pathlib import Path
import json
helpers=base/'skills/productive-ui/scripts'
text_helper=(helpers/'text-enlargement.mjs').read_text().replace('export ', '')
meter_helper=(helpers/'measure-workspace.mjs').read_text().replace('export ', '')
audit_helper=(helpers/'audit-interface.mjs').read_text().replace('export ', '')
axe_source=(base/'node_modules/axe-core/axe.min.js').read_text()
browser_errors=[]
for p in [page,cpage]:
 p.on('pageerror',lambda e: browser_errors.append(str(e)))
def install_helpers(p):
 for key,source in [('enlargeText',text_helper),('measureWorkspace',meter_helper),('auditInterface',audit_helper)]:
  if not p.evaluate(f"typeof {key} === 'function'"):p.add_script_tag(content=source)
def capture(p,stem,selectors,scale=1):
 p.evaluate('document.fonts.ready')
 install_helpers(p)
 if scale==2:
  text_measurement=p.evaluate('() => enlargeText(2)')
  record(stem+'-typography',text_measurement)
 p.mouse.move(1,1)
 snap(stem,p=p)
 values=p.evaluate("""selectors=>({viewport:{width:innerWidth,height:innerHeight},scrollY,scrollWidth:document.documentElement.scrollWidth,usableTop:document.querySelector('.topbar')?.getClientRects().length?document.querySelector('.topbar').getBoundingClientRect().bottom:0,usableBottom:document.querySelector('.mobile-nav')?.getClientRects().length?document.querySelector('.mobile-nav').getBoundingClientRect().top:innerHeight,controls:selectors.map(selector=>({selector,meter:(()=>{try{return measureWorkspace({workspace:selector})}catch(error){return {error:error.message}}})(),rect:document.querySelector(selector)?.getBoundingClientRect().toJSON(),fontSize:document.querySelector(selector)?getComputedStyle(document.querySelector(selector)).fontSize:null,lineHeight:document.querySelector(selector)?getComputedStyle(document.querySelector(selector)).lineHeight:null}))})""",selectors)
 record(stem+'-measurements',values)
 return values
def audit(p,stem):
 install_helpers(p)
 own=p.evaluate("() => auditInterface({root:'main',minTextPx:12,targetPx:24})")
 record(stem+'-interface-audit',own)
 if not p.evaluate("typeof axe !== 'undefined'"):p.add_script_tag(content=axe_source)
 independent=p.evaluate("async () => await axe.run(document.querySelector('main'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})")
 record(stem+'-axe',independent)
 return {'renderedFindings':len(own.get('findings',[])),'axeViolations':len(independent['violations']),'axeIncomplete':len(independent['incomplete'])}
