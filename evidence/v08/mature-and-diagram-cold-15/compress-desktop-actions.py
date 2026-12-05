import re,builtins
origprint=builtins.print
log=(E/'session-log.txt').open('a',encoding='utf-8')
def print(*a,**kw):
 origprint(*a,**kw)
 origprint(*a,file=log,flush=True)
print('Probe correction: View options is mobile-only; initial desktop locator timed out. Resize native checkbox center is overlaid by visual switch; verified unchecked, clicked visible Resize label successfully. Neither is scored as a product failure.')
page.get_by_role('spinbutton',name='Width:',exact=True).fill('900');page.keyboard.press('Tab');page.wait_for_timeout(700)
page.get_by_role('combobox',name='Compression format',exact=True).nth(1).select_option(label='WebP');page.wait_for_timeout(1200)
page.get_by_role('spinbutton',name='Quality:',exact=True).fill('65');page.keyboard.press('Tab');page.wait_for_timeout(2200)
print('After settings',page.locator('body').inner_text())
page.get_by_role('button',name=re.compile('Zoom .*edit zoom')).click();print(page.locator('body').aria_snapshot()[:3000])
print(json.dumps(snap('compress-desktop-settings'),ensure_ascii=False))
