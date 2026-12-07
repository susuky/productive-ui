control_views=[]
for width,height,double in [(390,844,False),(320,568,False),(390,480,True),(320,568,True)]:
    label=f'after19-final-reference-controls-{width}x{height}-'+('2x' if double else '1x')
    visual_case(after180,label,'inquiry',width,height,False)
    if double:apply_true2x(after180,label)
    after180.locator('#selected-refs').scroll_into_view_if_needed()
    screenshot(after180,label+'-references.jpg')
    heading=after180.locator('.refs-heading').evaluate("(e)=>({label:e.textContent,rect:{width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height},button:{width:e.querySelector('button').getBoundingClientRect().width,height:e.querySelector('button').getBoundingClientRect().height}})")
    first=after180_pending['clientReferences'][0]
    after180.locator('[data-client-reference="'+first['id']+'"]').click()
    if double:apply_true2x(after180,label+'-viewer')
    screenshot(after180,label+'-preview-top.jpg')
    with after180.expect_download() as dl:after180.locator('#use-photo').click()
    target=E/'native'/(label+'-'+first['name']);dl.value.save_as(str(target))
    assert target.read_bytes()==base64.b64decode(first['dataUrl'].split(',',1)[1])
    screenshot(after180,label+'-original-download-control.jpg')
    geometry=after180.locator('#photo-dialog').evaluate("(d)=>({width:d.getBoundingClientRect().width,clientWidth:d.clientWidth,scrollWidth:d.scrollWidth,viewportWidth:innerWidth,viewportHeight:innerHeight})")
    assert geometry['scrollWidth']<=geometry['clientWidth']+1
    after180.locator('#close-photo').click()
    control_views.append({'case':label,'heading':heading,'viewer':geometry,'nativeOriginalDownloadBytesExact':True})
save_json('measurements/final-reference-controls.json',control_views)
result=control_views
