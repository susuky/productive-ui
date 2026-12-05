SIZES=[(1440,900),(1024,768),(390,844),(320,568),(390,420)]
async def matched_main():
 for product in ['G','P','A']:
  for state in ['before','after']:
   p=pages[product+'-'+state]
   for w,h in SIZES[1:]:
    await restore_fonts(p);await p.set_viewport_size({'width':w,'height':h})
    await p.keyboard.press('Control+Home');await p.wait_for_timeout(200)
    await capture(p,f'{product}-{state}-main-{w}x{h}')
   await double_fonts(p,f'{product}-{state}-main-390x420-2x')
   await p.keyboard.press('Control+Home');await p.wait_for_timeout(150)
   await capture(p,f'{product}-{state}-main-390x420-2x')
   await restore_fonts(p)
async def matched_G_return():
 for state in ['before','after']:
  p=pages['G-'+state]
  await p.set_viewport_size({'width':1440,'height':900})
  await p.get_by_text('歸還',exact=True).click();await p.wait_for_timeout(400)
  for w,h in SIZES:
   await restore_fonts(p);await p.set_viewport_size({'width':w,'height':h})
   await capture(p,f'G-{state}-return-{w}x{h}')
   if (w,h) in [(320,568),(390,420)]:
    await double_fonts(p,f'G-{state}-return-{w}x{h}-2x')
    await capture(p,f'G-{state}-return-{w}x{h}-2x')
  print('RETURN',state,(await p.locator('#editor').inner_text())[:2000])
