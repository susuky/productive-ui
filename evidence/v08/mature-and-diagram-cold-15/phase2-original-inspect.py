page=ctx.new_page();page.set_default_timeout(7000);page.goto('http://127.0.0.1:5840/studies/editable-diagram/current-input/output/');page.wait_for_timeout(500);snap('phase2-original-diagram-preview')
with page.expect_download() as dd:page.get_by_role('link',name='SVG',exact=True).click()
dd.value.save_as(str(E/'original-document-reader.svg'))
(E/'original-readme-680.html').write_text('<!doctype html><meta charset="utf-8"><title>Original README 680</title><style>body{margin:20px;font:16px Arial}img{display:block;width:680px;max-width:100%}</style><h1>Original ordinary-request SVG at 680px</h1><img src="original-document-reader.svg">')
page.goto('file://'+str(E/'original-readme-680.html'));page.wait_for_timeout(500);page.screenshot(path=str(E/'phase2-original-readme-680.png'),full_page=True);print('Original actual README',page.locator('img').evaluate('(e)=>({width:e.getBoundingClientRect().width,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight})'))
import xml.etree.ElementTree as ET
svgroot=ET.fromstring((E/'original-document-reader.svg').read_text());print('Original exported text sizes',[e.attrib.get('font-size') for e in svgroot.iter() if e.tag.endswith('text')][:30])
print('Original input skill matched current?',(R/'docs/studies/editable-diagram/current-input/input/productive-ui/SKILL.md').read_text()==(R/'skills/productive-ui/SKILL.md').read_text())
