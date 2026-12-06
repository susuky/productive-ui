#!/usr/bin/env python3
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
code=(root/'docs/reviews/v08/atlas-experience-51/phase7-finish.py').read_text()
a=code.index(" checks['beforeHeading']=capture_heading('pre-h1')")
b=code.index(" page.set_viewport_size({'width':390,'height':844});page.evaluate('scrollTo(0,0)');page.add_script_tag",a)
replacement=""" previous=json.loads((EVIDENCE/'phase7-finish-results.json').read_text())
 checks['firstAttempt']='phase7-finish-results.json';checks['beforeHeading']=previous['beforeHeading'];checks['build']=previous['build']
 page.evaluate("async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished));await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}")
 checks['stage']='heading-after-settled';checks['afterHeading']=capture_heading('final-h1-settled')
 checks['headingVisualDifferences']=deep_diff([{k:v for k,v in x.items() if k!='tag'} for x in checks['beforeHeading']],[{k:v for k,v in x.items() if k!='tag'} for x in checks['afterHeading']])
 checks['headingTypographyExact']=all(a['styles']==b['styles'] and a['text']==b['text'] for a,b in zip(checks['beforeHeading'],checks['afterHeading']))
 assert checks['headingTypographyExact']
 assert all(isinstance(d['expected'],(int,float)) and isinstance(d['actual'],(int,float)) for d in checks['headingVisualDifferences'])
 checks['headingGeometryMaximumDifference']=max([abs(d['expected']-d['actual']) for d in checks['headingVisualDifferences']]+[0])
 checks['headingGeometryToleranceCssPx']=0.5
 assert checks['headingGeometryMaximumDifference']<0.5
 assert all(x['tag']=='H1' for x in checks['afterHeading'])
"""
code=code[:a]+replacement+code[b:]
code=code.replace("save_json('phase7-finish-results.json',checks)","save_json('phase7-resume-results.json',checks)").replace("snap('phase7-finish-failure')","snap('phase7-resume-failure')")
exec(compile(code,'phase7-resume','exec'),globals())
