keyboard_results=[]
for page,prefix in [(beforevis,'before18-180'),(after180,'after19-180')]:
    for width,height in [(1440,1000),(390,844),(320,568),(390,480)]:
        try:
            item=keyboard_walk(page,prefix,width,height,True)
            keyboard_results.append({'prefix':prefix,'width':width,'height':height,'passed':True,**item})
        except Exception:
            error=traceback.format_exc()
            save_json('failures/'+prefix+f'-keyboard-{width}x{height}.json',{'traceback':error,'geometry':page.evaluate(GEOMETRY)})
            screenshot(page,prefix+f'-keyboard-failed-{width}x{height}.jpg')
            keyboard_results.append({'prefix':prefix,'width':width,'height':height,'passed':False,'traceback':error})
save_json('measurements/matched-keyboard-focus-matrix.json',keyboard_results)
result=keyboard_results
