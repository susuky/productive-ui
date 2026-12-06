#!/usr/bin/env python3
from pathlib import Path
root=Path('/home/nvidia/ping/productive-ui')
code=(root/'docs/reviews/v08/atlas-experience-51/phase7-finish.py').read_text()
a=code.index(" checks['beforeHeading']=capture_heading('pre-h1')")
b=code.index(" page.set_viewport_size({'width':390,'height':844});page.evaluate('scrollTo(0,0)');page.add_script_tag",a)
replacement=""" previous=json.loads((EVIDENCE/'phase7-finish-results.json').read_text())
 checks['beforeHeading']=previous['beforeHeading']
 def settled():
  page.evaluate("async()=>{await document.fonts.ready;await Promise.allSettled(document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished));await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame)}")
 def block_headings():
  return page.locator('.set-block-title > :first-child').evaluate_all("els=>els.map(e=>{const s=getComputedStyle(e);return {tag:e.tagName,text:e.textContent,rect:e.getBoundingClientRect().toJSON(),styles:Object.fromEntries(['fontSize','fontFamily','fontWeight','lineHeight','letterSpacing','marginTop','marginBottom','marginLeft','marginRight'].map(k=>[k,s[k]]))}})")
 def block_matrix():
  result=[]
  for label,w,h in [('desktop',1440,1000),('phone',390,844),('narrow',320,640),('short',390,480)]:
   page.set_viewport_size({'width':w,'height':h});page.evaluate('scrollTo(0,0)');settled();result.append({'view':label,'headings':block_headings()})
  return result
 checks['beforeExerciseHeadings']=block_matrix()
 p=SRC/'apps/web/src/components/SetLogger.tsx';s=p.read_text()
 old='<div className="set-block-title"><h3>'
 assert s.count(old)==1
 s=s.replace(old,'<div className="set-block-title"><h2>').replace('exerciseName(block.data.nameSnapshot)}</h3><p className="block-context">','exerciseName(block.data.nameSnapshot)}</h2><p className="block-context">')
 p.write_text(s)
 change_file('apps/web/src/components/SetLogger.css','.routine-block .set-block-title h3 { font-size: 1rem; line-height: 1.4; text-wrap: wrap; }','.routine-block .set-block-title h2 { font-size: 1rem; line-height: 1.4; letter-spacing: normal; text-wrap: wrap; }')
 checks['build']=run('build-06',['npm','run','build']);assert checks['build']['exit']==0
 shutil.copytree(SRC/'apps/web/dist',OUT/'runtime-matched/frontend',dirs_exist_ok=True)
 launch('profile-matched',21952);refresh_candidate()
 page.goto('http://127.0.0.1:21952/#/training',wait_until='networkidle')
 page.locator('.session-item').filter(has_text=author['training']['name']).click();settled()
 checks['stage']='heading-order-after';checks['afterHeading']=capture_heading('final-h1-settled')
 checks['headingVisualDifferences']=deep_diff([{k:v for k,v in x.items() if k!='tag'} for x in checks['beforeHeading']],[{k:v for k,v in x.items() if k!='tag'} for x in checks['afterHeading']])
 checks['headingTypographyExact']=all(a['styles']==b['styles'] and a['text']==b['text'] for a,b in zip(checks['beforeHeading'],checks['afterHeading']))
 assert checks['headingTypographyExact']
 checks['headingGeometryMaximumDifference']=max([abs(d['expected']-d['actual']) for d in checks['headingVisualDifferences']]+[0])
 checks['headingGeometryToleranceCssPx']=0.5;assert checks['headingGeometryMaximumDifference']<0.5
 checks['afterExerciseHeadings']=block_matrix()
 before=[{k:v for k,v in h.items() if k!='tag'} for x in checks['beforeExerciseHeadings'] for h in x['headings']]
 after=[{k:v for k,v in h.items() if k!='tag'} for x in checks['afterExerciseHeadings'] for h in x['headings']]
 checks['exerciseHeadingDifferences']=deep_diff(before,after)
 assert all(a['styles']==b['styles'] and a['text']==b['text'] for a,b in zip(before,after))
 checks['exerciseGeometryMaximumDifference']=max([abs(d['expected']-d['actual']) for d in checks['exerciseHeadingDifferences']]+[0])
 assert checks['exerciseGeometryMaximumDifference']<0.5
 checks['headingTree']=page.locator('h1,h2,h3,h4,h5,h6').evaluate_all("els=>els.filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible').map(e=>({tag:e.tagName,text:e.textContent}))")
"""
code=code[:a]+replacement+code[b:]
code=code.replace("'apps/web/src/components/SetLogger.css','apps/web/src/lib/meal-totals.ts'","'apps/web/src/components/SetLogger.css','apps/web/src/components/SetLogger.tsx','apps/web/src/lib/meal-totals.ts'")
code=code.replace("save_json('phase7-finish-results.json',checks)","save_json('phase8-finish-results.json',checks)").replace("snap('phase7-finish-failure')","snap('phase8-finish-failure')")
exec(compile(code,'phase8-finish','exec'),globals())
