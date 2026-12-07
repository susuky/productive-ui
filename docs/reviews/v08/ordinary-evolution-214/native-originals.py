import base64,urllib.parse
original_results=[]
def media_bytes(uri):
 head,data=uri.split(',',1)
 return base64.b64decode(data) if ';base64' in head else urllib.parse.unquote_to_bytes(data)
def original_equal(k,label,file,expected):
 raw=file.read_bytes();ok=raw==expected
 result={'product':k,'path':label,'download':str(file.relative_to(ROOT)),'actualBytes':len(raw),'sourceBytes':len(expected),'exact':ok}
 original_results.append(result);event('original-native-download',**result);print('ORIGINAL',k,label,'PASS' if ok else 'FAIL',len(raw));assert ok
def run_originals(k):
 p=pages_after[k];reset_view(p,ctx_after);close_overlays(p);v=json.loads((EV/'native'/(k+'-input.json')).read_text())
 if k=='stillwork':
  p.locator('button[data-scene="editor"]:visible').click();p.locator('[data-note="1"]').click()
  for i,file in enumerate(v['workspace']['notes'][1]['attachments']):
   p.locator('[data-open-image="'+file['id']+'"]').click();p.locator('#note-original-size').click();p.locator('#note-original-size').click()
   out=download(p,p.locator('#note-original-download'),'stillwork-original-'+str(i)+'.png');original_equal(k,'viewer-'+file['name'],out,media_bytes(file['dataURL']))
   shot(p,'stillwork-original-viewer-'+str(i));p.locator('#note-original-close').click()
 elif k=='bookshop':
  p.locator('#navShelf').click();book=v['data']['books'][-1]
  p.locator('[data-action="book"][data-id="'+book['id']+'"]').first.click()
  out=download(p,p.locator('.cover-original'),'bookshop-original-cover.png');original_equal(k,'daily-book-detail',out,media_bytes(book['coverMedia']['dataURL']));shot(p,'bookshop-direct-original-detail')
  p.locator('[data-action="edit-book"][data-id="'+book['id']+'"]').click();event('book-direct-context-edit',open=p.locator('#bookEditForm').is_visible());p.keyboard.press('Escape');p.locator('#navDesk').click()
  r=v['data']['reservations'][0];p.locator('[data-action="status-filter"][data-status="'+r['status']+'"]').click();p.locator('[data-action="record"][data-id="'+r['id']+'"]').first.click()
  out=download(p,p.locator('.record-original').first,'bookshop-original-reservation.png');original_equal(k,'reservation-full-cover',out,media_bytes(r['items'][0]['coverMedia']['dataURL']));p.keyboard.press('Escape')
  p.locator('[data-action="status-filter"][data-status="pending"]').click();collect=p.locator('[data-action="quick-collect"]').first
  if collect.count():
   rid=collect.get_attribute('data-id');collect.click();p.locator('#quickUndo').wait_for();reset_view(p,ctx_after,1440,900,2);shot(p,'bookshop-collected-feedback-200');p.locator('#quickUndo').click();event('book-collection-undo',record=rid,visible=p.locator('[data-action="quick-collect"][data-id="'+rid+'"]').is_visible());reset_view(p,ctx_after)
 elif k=='photography':
  p.goto(p.url.split('#')[0]+'#inquiry')
  for i,file in enumerate(v['clientReferences']):
   p.locator('[data-open-photo="'+file['id']+'"]').click();out=download(p,p.locator('#use-photo'),'photography-client-original-'+str(i)+'.png');original_equal(k,'client-'+file['name'],out,media_bytes(file['dataUrl']));p.locator('#close-photo').click()
  p.goto(p.url.split('#')[0]+'#studio');p.locator('#studio-filter').select_option('all');p.locator('[data-studio-entry="4c3dff12-ae86-4a85-8361-d87f2f4f0c8d"]').click()
  for i,file in enumerate(v['clientReferences']):
   p.locator('[data-studio-media="'+file['id']+'"]').click();p.locator('#studio-media-size').click();p.locator('#studio-media-size').click()
   out=download(p,p.locator('#studio-media-download'),'photography-owner-original-'+str(i)+'.png');original_equal(k,'owner-'+file['name'],out,media_bytes(file['dataUrl']));shot(p,'photography-owner-original-'+str(i));p.locator('#studio-media-close').click()
  p.locator('[data-studio-reference]').first.click();event('owner-attribution',text=p.locator('#studio-media-source').inner_text(),href=p.locator('#studio-media-source').get_attribute('href'));p.locator('#studio-media-close').click()
 elif k=='morrow':
  p.locator('#open-art').click();out=download(p,p.locator('#download-original'),'morrow-original.svg');original_equal(k,'standalone-unmodified-SVG',out,v['artworks']['reviewer211-original.svg'].encode());shot(p,'morrow-original-download');p.keyboard.press('Escape')
 elif k=='frame':
  p.locator('#photo-preview').click();p.locator('#photo-actual').click();p.locator('#photo-fit').click()
  out=download(p,p.locator('#photo-download'),'frame-original.png');original_equal(k,'complete-artwork',out,media_bytes(v['records'][7]['photo']['data']));shot(p,'frame-original-viewer');p.keyboard.press('Escape')
for k in paths:
 try:run_originals(k)
 except Exception:event('original-proof-failure',product=k,error=traceback.format_exc());print('ORIGINAL_ERROR',k,traceback.format_exc())
(EV/'native/original-download-results.json').write_text(json.dumps(original_results,ensure_ascii=False,indent=2))
