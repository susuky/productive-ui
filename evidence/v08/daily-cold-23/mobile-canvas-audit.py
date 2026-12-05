ckm=browser.new_context(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,accept_downloads=True)
contexts.append(ckm);km=ckm.new_page();km.set_default_timeout(7000)
cdp=ckm.new_cdp_session(km)
touch_results=[]
for w,h in [(390,844),(320,568),(390,420)]:
    km.set_viewport_size({"width":w,"height":h});km.goto(canvas_url);km.wait_for_timeout(500)
    km.get_by_role("button",name="顯示全部內容",exact=True).click()
    km.evaluate(font_script);km.wait_for_timeout(250)
    canvases=km.locator("canvas").evaluate_all("(es)=>es.map(e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,class:e.className}})")
    rect=max(canvases,key=lambda r:r["width"]*r["height"])
    cx=w/2;cy=rect["y"]+rect["height"]*.5
    shot(km,f"kanso-canvas-touch-{w}x{h}-font2-before")
    before_scale=km.evaluate("window.visualViewport.scale")
    points=lambda delta:[{"x":cx-delta,"y":cy,"id":1},{"x":cx+delta,"y":cy,"id":2}]
    cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":points(35)})
    for delta in [45,55,65,75,85]:
        cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":points(delta)});km.wait_for_timeout(30)
    cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
    km.wait_for_timeout(150)
    shot(km,f"kanso-canvas-touch-{w}x{h}-font2-after")
    item={"viewport":[w,h],"method":"actual two-contact CDP touch gesture in fresh has_touch/is_mobile context","startDistance":70,"endDistance":170,"browserPageScaleBefore":before_scale,"browserPageScaleAfter":km.evaluate("window.visualViewport.scale"),"fontValidation":km.evaluate(font_validate),"canvasRect":rect}
    touch_results.append(item);emit({"touch":item})
(E/"canvas-touch-results.json").write_text(json.dumps(touch_results,ensure_ascii=False,indent=2)+"\n")
