stale_mobile=mobile_ctx.pages[-1]
stale_mobile.screenshot(path=str(SE/'probe-serviceworker-upgrade-toast.png'))
print('Rebuild in open context produced update prompt',stale_mobile.locator('body').inner_text()[-800:])
stale_mobile_ctx=mobile_ctx
mobile_ctx=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,device_scale_factor=1,accept_downloads=True)
setup=(SE/'probe-setup.py').read_text().split('cm=prepare_mobile')[0].replace(".nth(1).select_option",".last.select_option")
setup=setup.replace("p.wait_for_timeout(1400)","p.wait_for_timeout(1400)\n    dismiss=p.get_by_role('button',name='dismiss',exact=True)\n    if dismiss.count() and dismiss.is_visible():dismiss.tap()")
exec(setup)
(SE/'probe-current-setup.py').write_text(setup)
print('Fresh browser context for fixed candidate; no product code/state modified for this correction.')
resultshort=mobile_case(5944,390,480,'after')
result390=mobile_case(5944,390,844,'after')
