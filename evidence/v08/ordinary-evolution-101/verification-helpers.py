FIX=json.loads((ROOT/'evidence/v08/ordinary-cold-95/fixture.json').read_text())
NATIVE=[]
async def take_download(locator,name):
    async with page.expect_download() as event:
        await locator.click()
    item=await event.value
    target=EVI/name
    await item.save_as(str(target))
    return target
async def fresh_nav(name,suffix=''):
    await page.goto(URLS[name]+suffix,wait_until='networkidle')
    await page.reload(wait_until='networkidle')
async def export_product(name,label):
    if name=='stillwork':
        d=page.locator('.demo-options')
        if not await d.evaluate('(e)=>e.open'):await d.locator('summary').click()
        return await take_download(page.get_by_role('button',name='Export workspace',exact=True),label+'.json')
    if name=='bookshop':
        if not await page.get_by_role('button',name='匯出全部資料',exact=True).is_visible():
            await page.get_by_role('button',name='書目與資料',exact=True).click()
        return await take_download(page.get_by_role('button',name='匯出全部資料',exact=True),label+'.json')
    d=page.locator('#draft-menu')
    if not await d.evaluate('(e)=>e.open'):await d.locator('summary').click()
    return await take_download(page.get_by_role('button',name='下載草稿 ↓',exact=True),label+'.json')
def photo_fields(o):
    return {k:v for k,v in o.items() if k not in ('savedAt','updatedAt')}
def differ(a,b,path=''):
    if type(a)!=type(b):return [{'path':path,'reason':'type','a':type(a).__name__,'b':type(b).__name__}]
    if isinstance(a,dict):
        rows=[]
        for k in sorted(set(a)|set(b)):
            if k not in a or k not in b:rows.append({'path':path+'/'+k,'reason':'missing'})
            else:rows+=differ(a[k],b[k],path+'/'+k)
        return rows
    if isinstance(a,list):
        rows=[] if len(a)==len(b) else [{'path':path,'reason':'length','a':len(a),'b':len(b)}]
        for i,(x,y) in enumerate(zip(a,b)):rows+=differ(x,y,path+'/'+str(i))
        return rows
    return [] if a==b else [{'path':path,'reason':'value','a':a,'b':b}]
async def native_edit(field,marker):
    before=await field.input_value()
    start=await field.evaluate('(e)=>e.selectionStart')
    await page.keyboard.insert_text(marker)
    edited=await field.input_value()
    expected=before[:start]+marker+before[start:]
    await field.press('Control+z')
    undone=await field.input_value()
    await field.press('Control+Shift+z')
    redone=await field.input_value()
    result={'caret':start,'length':len(before),'marker':marker,'edit':edited==expected,'undo':undone==before,'redo':redone==expected,'fullText':redone}
    assert all(result[k] for k in ['edit','undo','redo']),result
    return result
