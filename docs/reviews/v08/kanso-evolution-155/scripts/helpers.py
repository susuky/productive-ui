def capture(label,width,height,scale=False):
 page.set_viewport_size({'width':width,'height':height})
 page.reload(wait_until='domcontentloaded');page.wait_for_selector('.bn-editor')
 page.wait_for_timeout(450)
 page.evaluate('document.fonts.ready')
 page.locator('.note-workspace').hover();page.mouse.wheel(0,-100000);page.wait_for_timeout(160);page.mouse.move(0,0)
 if scale:page.evaluate((DOC/'scripts/text200.js').read_text())
 page.wait_for_timeout(250)
 if scale:
  audit=page.evaluate((DOC/'scripts/font-audit.js').read_text())
  save(label+'-font-audit',audit)
  emit({'font_audit':label,'rendered':len(audit['rows']),'mismatches':len(audit['mismatches']),'uncovered':len(audit['uncovered'])})
 save(label+'-geometry',page.evaluate((DOC/'scripts/geometry.js').read_text()))
 snap(label)

def state_shot(label,scale=True):
 if scale:page.evaluate((DOC/'scripts/text200.js').read_text())
 page.wait_for_timeout(200)
 if scale:
  audit=page.evaluate((DOC/'scripts/font-audit.js').read_text());save(label+'-font-audit',audit)
  emit({'font_audit':label,'rendered':len(audit['rows']),'mismatches':len(audit['mismatches']),'uncovered':len(audit['uncovered'])})
 save(label+'-geometry',page.evaluate((DOC/'scripts/geometry.js').read_text()));snap(label)
