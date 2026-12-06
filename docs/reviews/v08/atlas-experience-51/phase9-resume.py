#!/usr/bin/env python3
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
code=(root/'docs/reviews/v08/atlas-experience-51/phase9-diary-refinement.py').read_text()
a=code.index(" checks['runtime']=atlas_runtime('runtime-matched',21952)")
b=code.index(" checks['stage']='distinct-ingredient-fixtures'",a)
resume=""" previous=json.loads((EVIDENCE/'phase9-diary-results.json').read_text());checks.update(previous)
 for key in ['error','traceback','failureView']:checks.pop(key,None)
 checks['firstAttempt']='phase9-diary-results.json';checks['stage']='restore-range-controls'
 checks['runtime']=atlas_runtime('runtime-matched',21952);launch('profile-matched',21952)
 page.goto('http://127.0.0.1:21952/#/nutrition?date=2026-12-06&from=2026-12-05',wait_until='networkidle')
 page.set_viewport_size({'width':390,'height':844})
 options=page.locator('.nutrition-period-options');summary=options.locator(':scope > summary')
 summary.evaluate("e=>e.scrollIntoView({block:'center'})")
 if not options.evaluate('(e)=>e.open'):summary.click()
 assert options.evaluate('(e)=>e.open')
 start=options.get_by_label('開始日期',exact=True).filter(visible=True)
 start.wait_for(state='visible');snap('phase9-range-native-controls-open')
 start.fill('2026-12-06')
 if options.evaluate('(e)=>e.open'):summary.click()
 checks['restoredDateRows']=diary_state()
 assert all('2026-12-06' not in r['text'] for r in checks['restoredDateRows'])
 snap('phase9-range-restored')
"""
code=code[:a]+resume+code[b:]
code=code.replace("save_json('phase9-diary-results.json',checks)","save_json('phase9-resume-results.json',checks)").replace("save_json('phase9-diary-summary.json'","save_json('phase9-resume-summary.json'").replace("snap('phase9-diary-failure')","snap('phase9-resume-failure')")
exec(compile(code,'phase9-resume','exec'),globals())
