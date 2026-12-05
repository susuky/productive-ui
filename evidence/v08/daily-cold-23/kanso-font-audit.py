for product,page in [("kanso-note",k2),("kanso-canvas",k3)]:
    if product=="kanso-canvas":page.goto(canvas_url)
    for w,h in viewports:
        item={"product":product,"viewport":[w,h]}
        try:
            page.set_viewport_size({"width":w,"height":h});page.reload();page.wait_for_timeout(500)
            if product=="kanso-note":
                page.get_by_label("筆記標題",exact=True).click();page.get_by_label("筆記標題",exact=True).press("Control+Home")
            else:page.get_by_role("button",name="顯示全部內容",exact=True).click()
            item["baseline"]=page.evaluate(metric_script);shot(page,f"{product}-{w}x{h}")
            item["font2"]=page.evaluate(font_script);page.wait_for_timeout(100)
            item["enlarged"]=page.evaluate(metric_script);shot(page,f"{product}-{w}x{h}-font2")
            if product=="kanso-note":
                field=page.get_by_role("textbox",name="筆記內容",exact=True)
                field.click();field.press("Control+End");page.keyboard.insert_text(" [text check]");field.press("Control+Z")
                item["undoPreservedBody"]=field.inner_text()==kanso_body_saved
                item["editorHasFocus"]=field.evaluate("(e)=>e===document.activeElement||e.contains(document.activeElement)")
                page.get_by_label("筆記標題",exact=True).click();page.wait_for_timeout(700)
                item["titleExact"]=page.get_by_label("筆記標題",exact=True).input_value()==INPUT["kansoTitle"]
            else:
                page.get_by_role("button",name="顯示全部內容",exact=True).click()
                item["fitControlReached"]=True
                page.get_by_role("button",name="縮小",exact=True).click()
                page.get_by_role("button",name="放大",exact=True).click()
                item["zoomControlsReached"]=True
            item["rebaselinedFont2"]=page.evaluate(font_script)
            item["task"]="passed"
        except Exception as exc:item["task"]="failed";item["error"]=str(exc);shot(page,f"{product}-{w}x{h}-failure")
        layout_results.append(item);persist_layout();emit({product:{"viewport":item["viewport"],"task":item["task"],"font2":item.get("font2"),"rebaseline":item.get("rebaselinedFont2"),"overflow":item.get("enlarged",{}).get("horizontalOverflow"),"undoPreservedBody":item.get("undoPreservedBody"),"error":item.get("error")}})
from PIL import Image,ImageDraw
for product in ["atlas-edit","kanso-note","kanso-canvas"]:
    sheet=Image.new("RGB",(1000,5*620),"#e7e7e7");draw=ImageDraw.Draw(sheet)
    for row,(w,h) in enumerate(viewports):
        for col,suffix in enumerate(["","-font2"]):
            path=D/f"{product}-{w}x{h}{suffix}.png"
            if not path.exists():continue
            im=Image.open(path).convert("RGB");im.thumbnail((485,580))
            x=col*500+(500-im.width)//2;y=row*620+35
            sheet.paste(im,(x,y));draw.text((col*500+12,row*620+10),f"{product} {w}x{h} "+("2x font" if suffix else "baseline"),fill="#111")
    sheet.save(D/f"{product}-viewport-sheet.jpg",quality=86)
