with page.expect_file_chooser() as fc:page.get_by_role('button',name='Open Ctrl+O',exact=True).click()
fc.value.set_files(str(E/'document-reader.excalidraw'));page.wait_for_timeout(1800);print(json.dumps(snap('native-imported'),ensure_ascii=False));print(page.locator('body').aria_snapshot()[:16000])
print('Canvas',page.locator('canvas').evaluate_all('(es)=>es.map(e=>({rect:{x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height},aria:e.getAttribute("aria-label")}))'))
