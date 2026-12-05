def mobile_case(port,w,h,kind):
    name=f'{kind}-{w}x{h}'
    p=prepare_mobile(port,w,h)
    dismiss=p.get_by_role('button',name='dismiss',exact=True)
    if dismiss.count() and dismiss.is_visible():dismiss.tap()
    p.screenshot(path=str(SE/(name+'-normal.png')))
    font2(p,name)
    p.screenshot(path=str(SE/(name+'-2x-start.png')))
    result={'url':p.url,'viewport':{'width':w,'height':h},'font_method':'All computed font sizes snapshotted before any mutation; each existing element including html receives its original computed px size multiplied by 2, absolute important. No page zoom.','controls':{},'downloads':[]}
    controls=[
      ('width',p.get_by_role('spinbutton',name='Width:',exact=True)),
      ('height',p.get_by_role('spinbutton',name='Height:',exact=True)),
      ('quality',p.get_by_role('spinbutton',name='Quality:',exact=True)),
      ('format',p.get_by_role('combobox',name='Compression format',exact=True).last)
    ]
    for key,loc in controls:
        result['controls'][key]={'before_scroll':meter(p,loc)}
        loc.scroll_into_view_if_needed()
        p.wait_for_timeout(200)
        result['controls'][key]['after_scroll']=meter(p,loc)
        p.screenshot(path=str(SE/(name+'-2x-'+key+'.png')))
        if key=='width':
            loc.tap();loc.fill('360');p.keyboard.press('Tab')
            p.wait_for_timeout(700)
            result['width_after']=loc.input_value()
        if key=='quality':
            loc.tap();loc.fill('65');p.keyboard.press('Tab')
            p.wait_for_timeout(1000)
            result['quality_after']=loc.input_value()
    link=p.get_by_role('link',name='Download WebP',exact=True)
    result['controls']['download_webp']=meter(p,link)
    with p.expect_download() as down:link.tap()
    path=SE/(name+'-360x270-q65.webp')
    down.value.save_as(str(path))
    im=Image.open(path)
    result['downloads'].append({'file':path.name,'format':im.format,'size':list(im.size),'mode':im.mode,'bytes':path.stat().st_size,'corner':im.getpixel((0,0))})
    select=p.get_by_role('combobox',name='Compression format',exact=True).last
    select.scroll_into_view_if_needed()
    result['controls']['format_before_actual_change']=meter(p,select)
    select.tap()
    p.wait_for_timeout(250)
    result['format_tap_focused_select']=select.evaluate('(e)=>document.activeElement===e')
    p.keyboard.press('Escape')
    select.select_option(label='Browser PNG')
    p.wait_for_timeout(1000)
    result['format_after']=select.input_value()
    restore_fonts(p)
    font2(p,name+'-png')
    result['dynamic_font_method']='After format change, restore stored original inline font styles, snapshot every current computed size, then reapply absolute 2x to the new state.'
    link=p.get_by_role('link',name='Download Browser PNG',exact=True)
    result['controls']['download_png']=meter(p,link)
    with p.expect_download() as down:link.tap()
    path=SE/(name+'-360x270.png')
    down.value.save_as(str(path))
    im=Image.open(path)
    result['downloads'].append({'file':path.name,'format':im.format,'size':list(im.size),'mode':im.mode,'bytes':path.stat().st_size,'corner':im.getpixel((0,0))})
    p.get_by_role('button',name='Browser PNG settings',exact=True).tap()
    p.wait_for_timeout(700)
    result['controls']['view_options']=meter(p,p.get_by_role('button',name='View options',exact=True))
    p.get_by_role('button',name='View options',exact=True).tap()
    p.wait_for_timeout(200)
    p.screenshot(path=str(SE/(name+'-2x-menu.png')))
    for key,label in [('rotate','Rotate image clockwise'),('pixelated','Pixelated preview'),('light','Light background')]:
        loc=p.get_by_role('button',name=label,exact=True)
        result['controls'][key]=meter(p,loc)
    p.get_by_role('button',name='Light background',exact=True).tap()
    p.wait_for_timeout(500)
    result['light_pressed']=p.get_by_role('button',name='Light background',exact=True).get_attribute('aria-pressed')
    p.get_by_role('button',name='Pixelated preview',exact=True).tap()
    p.wait_for_timeout(300)
    result['pixelated_pressed']=p.get_by_role('button',name='Pixelated preview',exact=True).get_attribute('aria-pressed')
    p.get_by_role('button',name='View options',exact=True).tap()
    p.wait_for_timeout(700)
    p.screenshot(path=str(SE/(name+'-2x-light.png')))
    close=p.get_by_role('button',name='Close image',exact=True)
    result['controls']['close']=meter(p,close)
    close.screenshot(path=str(SE/(name+'-close.png')))
    result['audit']=p.evaluate(audit_js+'; auditInterface({root:"body",minTextPx:12,targetPx:24})')
    close.tap()
    p.wait_for_timeout(300)
    result['close_returned_to_upload']=p.locator('input[type=file]').count()>0
    (SE/(name+'-results.json')).write_text(json.dumps(result,indent=2)+'\n')
    print('CASE',name,json.dumps({'downloads':result['downloads'],'controls':{key:(value.get('after_scroll',value)['primaryText']['bounds'] if 'primaryText' in value.get('after_scroll',value) else None) for key,value in result['controls'].items()},'closed':result['close_returned_to_upload']}))
    p.close()
    return result
