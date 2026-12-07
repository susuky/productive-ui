import zipfile
def content_text(value):
 if isinstance(value,str):return value
 if isinstance(value,list):return ''.join(content_text(v) for v in value)
 if isinstance(value,dict):return str(value.get('text',''))+content_text(value.get('content',[]))
 return ''
def full_read(label,archive):
 with zipfile.ZipFile(archive) as z: manifest=json.loads(z.read('workspace.json'))
 results=[]
 for note in manifest['notes']:
  page.goto('http://127.0.0.1:24312/?note='+note['id'],wait_until='domcontentloaded')
  page.wait_for_selector('.bn-editor');page.wait_for_timeout(180)
  title=page.locator('.document-title').input_value()
  actual=page.locator('.bn-block-outer[data-id]').evaluate_all('(es)=>es.map(e=>({id:e.dataset.id,text:e.querySelector(":scope > .bn-block > .bn-block-content .bn-inline-content")?.textContent||"",fullText:e.textContent}))')
  byid={b['id']:b for b in actual};expected=[]
  def walk(blocks):
   for b in blocks:
    expected.append({'id':b['id'],'type':b['type'],'text':content_text(b.get('content',[]))})
    walk(b.get('children',[]))
  walk(note['content'].get('blocks',[]))
  differences=[{'expected':b,'actual':byid.get(b['id'])} for b in expected if b['id'] not in byid or b['text']!=byid[b['id']]['text']]
  row={'id':note['id'],'url':page.url,'title':title,'title_exact':title==note['title'],'expected':expected,'actual':actual,'full_text':page.locator('.bn-editor').inner_text(),'differences':differences,'navigatorOnline':page.evaluate('navigator.onLine'),'images':page.locator('.bn-editor img').evaluate_all('(es)=>es.map(e=>({src:e.getAttribute("src"),complete:e.complete,naturalWidth:e.naturalWidth,naturalHeight:e.naturalHeight}))')}
  results.append(row);save(label+'-full-read',results);emit({'read':note['id'],'title_exact':row['title_exact'],'blocks':len(expected),'differences':len(differences),'online':row['navigatorOnline']})
  assert row['title_exact'] and not differences,note['id']
 return results
