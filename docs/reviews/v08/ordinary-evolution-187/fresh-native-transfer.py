def fresh_restore(version,fixture,prefix,expected):
    c=new_context(prefix)
    page=c.pages[0]
    assert page.url=='about:blank'
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    screenshot(page,prefix+'-aboutblank.jpg')
    page.goto(URL+version+'/#inquiry',wait_until='networkidle')
    blank_fields={k:page.locator('#'+k).input_value() for k in ['purpose','notes','contact','name']}
    assert all(v=='' for v in blank_fields.values())
    assert page.locator('[data-client-reference]').count()==0
    screenshot(page,prefix+'-native-blank.jpg')
    native_import(page,E/'native'/fixture)
    restored=export_json(page,prefix+'.json')
    original=json.loads((E/'native'/fixture).read_text())
    assert restored==original
    assert (E/'native'/(prefix+'.json')).read_bytes()==(E/'native'/fixture).read_bytes()
    confirm_fields(restored,expected)
    if restored.get('clientReferences'):check_client_media(restored,MEDIA,prefix)
    export_delivery(page,prefix)
    baseline='before18-180-saved-plus-pending.txt' if '180' in prefix else 'before18-182-saved-plus-pending.txt'
    check_delivery(prefix,restored,expected,(E/'native'/baseline).read_text())
    page.reload(wait_until='networkidle')
    reloaded=export_json(page,prefix+'-reloaded.json')
    assert reloaded==restored
    assert (E/'native'/(prefix+'-reloaded.json')).read_bytes()==(E/'native'/fixture).read_bytes()
    collect_portfolio(page,prefix)
    save_json('native/'+prefix+'-comparison.json',{'version':version,'freshAboutBlank':True,'nativeBlankFields':blank_fields,'nativeJsonImport':fixture,'entireImportedNativeObjectExact':True,'entireImportedNativeBytesExact':True,'entireReloadNativeBytesExact':True,'wholeOriginalFieldsExact':True,'clientReferences':len(restored.get('clientReferences',[])),'all14MetadataAnd8PortfolioOriginalBytes':True,'pageErrors':errors})
    close_context(c)
    return {'prefix':prefix,'fullObjectBytesAndMedia':True,'pageErrors':errors}
fresh_results=[]
for version,fixture,prefix,expected in [
('refinement-18','before18-180-saved-plus-pending.json','before18-180-fresh-qualified-restore',expected180pending),
('refinement-19','after19-180-saved-plus-pending.json','after19-180-fresh-qualified-restore',expected180pending),
('refinement-18','before18-182-saved-plus-pending.json','before18-182-fresh-qualified-restore',expected182pending),
('refinement-19','after19-182-saved-plus-pending.json','after19-182-fresh-qualified-restore',expected182pending)]:
    fresh_results.append(fresh_restore(version,fixture,prefix,expected))
save_json('native/fresh-native-transfer-comparison.json',fresh_results)
result=fresh_results
