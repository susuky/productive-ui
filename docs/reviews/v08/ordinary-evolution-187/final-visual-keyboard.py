final_visual_records={}
before182vis_c=new_context('before18-182-qualified');before182vis=before182vis_c.pages[0]
before182vis.goto(URL+'refinement-18/#inquiry',wait_until='networkidle')
assert export_json(before182vis,'before18-182-pre-final-visual.json')==json.loads((E/'native/before18-182-saved-plus-pending.json').read_text())
for page,prefix in [(after180,'after19-final-180'),(before182vis,'before18-182'),(after182,'after19-final-182')]:
    final_visual_records[prefix]=visual_matrix(page,prefix)
before180_matrix=json.loads((E/'measurements/before18-180-visual-matrix.json').read_text())
save_json('measurements/final-matched-visual-matrix.json',{'original180':{'before':before180_matrix,'after':final_visual_records['after19-final-180']},'original182':{'before':final_visual_records['before18-182'],'after':final_visual_records['after19-final-182']},'fullOriginalWorkloadsUnchanged':True})
final_keyboard=[]
for page,prefix in [(after180,'after19-final-180'),(before182vis,'before18-182'),(after182,'after19-final-182')]:
    for width,height in [(1440,1000),(390,844),(320,568),(390,480)]:
        try:
            focus_result=keyboard_walk(page,prefix,width,height,True)
            final_keyboard.append({'prefix':prefix,'width':width,'height':height,'passed':True,**focus_result})
        except Exception:
            error=traceback.format_exc()
            save_json('failures/'+prefix+f'-keyboard-{width}x{height}.json',{'traceback':error,'geometry':page.evaluate(GEOMETRY)})
            screenshot(page,prefix+f'-keyboard-failed-{width}x{height}.jpg')
            final_keyboard.append({'prefix':prefix,'width':width,'height':height,'passed':False,'fullFailure':'failures/'+prefix+f'-keyboard-{width}x{height}.json'})
save_json('measurements/final-keyboard-focus-matrix.json',final_keyboard)
assert all(row['passed'] for row in final_keyboard if row['prefix'].startswith('after19'))
result={'finalMatchedSceneViewportCases':32,'screens':64,'keyboard':final_keyboard,'everyVisibleFontAndFiniteLineHeightDoubled':True,'rootFont':'16px','zoom':1}
