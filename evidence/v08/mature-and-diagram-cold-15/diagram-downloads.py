page.get_by_role('button',name='Overview',exact=True).click()
with page.expect_download() as d:page.get_by_role('link',name='Download Excalidraw',exact=True).click()
d.value.save_as(str(E/'document-reader.excalidraw'));print('Excalidraw download',d.value.suggested_filename,os.path.getsize(E/'document-reader.excalidraw'))
with page.expect_download() as d:page.get_by_role('link',name='SVG',exact=True).click()
d.value.save_as(str(E/'document-reader.svg'));print('SVG download',d.value.suggested_filename,os.path.getsize(E/'document-reader.svg'))
(E/'README.md').write_text('# Document Reader\n\n![Document Reader architecture](document-reader.svg)\n\n[Editable source](document-reader.excalidraw)\n',encoding='utf-8')
(E/'readme-preview.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><title>README preview</title><body style="font:16px system-ui;max-width:900px;margin:32px auto;padding:0 20px"><h1>Document Reader</h1><img style="max-width:100%" alt="Document Reader architecture" src="document-reader.svg"><p><a href="document-reader.excalidraw">Editable source</a></body></html>')
preview=ctx.new_page();preview.goto('http://127.0.0.1:5840/evidence/v08/mature-and-diagram-cold-15/readme-preview.html');preview.wait_for_timeout(500);preview.screenshot(path=str(E/'diagram-readme-preview.png'),full_page=True);print('README image',preview.locator('img').evaluate('(e)=>({complete:e.complete,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight})'));preview.close()
diagram=page
page=ctx.new_page();page.set_default_timeout(10000)
try:
 page.goto('https://excalidraw.com/',timeout=45000);page.wait_for_timeout(2500);print(json.dumps(snap('official-excalidraw-start'),ensure_ascii=False));print(page.locator('body').aria_snapshot()[:14000])
except Exception as e:print('Official Excalidraw navigation',repr(e))
