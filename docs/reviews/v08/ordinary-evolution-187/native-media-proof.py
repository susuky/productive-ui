from email import policy
from email.parser import BytesParser
from collections import Counter
from urllib.parse import urlparse
from PIL import Image
import io,base64
MEDIA=json.loads((E/'fixtures/original-media-manifest.json').read_text())
def upload_images(page,paths):
    with page.expect_file_chooser() as chooser:page.locator('#add-reference-images').click()
    chooser.value.set_files([str(p) for p in paths])
    expect(page.locator('#add-reference-images')).to_be_enabled(timeout=30000)
    expect(page.locator('#add-reference-images')).to_have_text('加入照片')
def check_client_media(record,expected_media,prefix):
    actual=record['clientReferences']
    assert len(actual)==len(expected_media),(prefix,len(actual),len(expected_media))
    assert len({v['id'] for v in actual})==len(actual)
    checks=[]
    for i,(item,source) in enumerate(zip(actual,expected_media)):
        for key in ['name','type','size','lastModified','width','height']:
            assert item[key]==source[key],(prefix,i,key,item[key],source[key])
        assert item['id'].startswith('client-')
        body=base64.b64decode(item['dataUrl'].split(',',1)[1])
        original=(R/source['source']).read_bytes()
        assert body==original,(prefix,i,'full original bytes')
        with Image.open(io.BytesIO(body)) as im:assert im.size==(source['width'],source['height'])
        checks.append({'id':item['id'],'order':i,'source':source,'fullOriginalBytesEqual':True})
    save_json('native/'+prefix+'-client-media-comparison.json',checks)
    return checks
def check_delivery(prefix,record,expected_fields,baseline_text=None):
    for key in ['purpose','notes','contact']:
        assert record[key]==expected_fields[key],(prefix,key,'original full string')
    txt=(E/'native'/f'{prefix}.txt').read_bytes()
    text=txt.decode()
    for key in ['purpose','notes','contact']:
        assert expected_fields[key] in text,(prefix,key,'full original TXT string')
    refs=record.get('clientReferences',[])
    if baseline_text is not None:
        additions='\n'.join(str(i+1)+'. '+f['name']+'\n   ID: '+f['id']+'\n   '+(f['type'] or '未標示格式')+' · '+str(f['size'])+' bytes · '+str(f['width'])+' × '+str(f['height'])+' px\n   原檔日期：'+datetime.datetime.fromtimestamp(f['lastModified']/1000,datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')+'（'+str(f['lastModified'])+' ms）' for i,f in enumerate(refs))
        expected_text=baseline_text.replace('想法與需求：\n','自備參考照片（依加入順序）：\n'+additions+'\n想法與需求：\n') if refs else baseline_text
        assert text==expected_text,(prefix,'complete TXT differs from original text plus explicit media section')
    data=(E/'native'/f'{prefix}.eml').read_bytes()
    message=BytesParser(policy=policy.default).parsebytes(data)
    assert str(message['To'])==record['studio']['email']
    assert str(message['Subject'])=='拍攝詢問｜'+(record['purpose'] or record['name'] or '慢日 MANRI')
    parts=list(message.iter_parts());assert len(parts)==2+len(refs),(prefix,'MIME parts')
    assert parts[0].get_content_type()=='text/plain' and parts[0].get_payload(decode=True)==txt
    attachment=parts[1].get_payload(decode=True)
    assert parts[1].get_filename()=='manri-inquiry.json'
    native=(E/'native'/f'{prefix}.json').read_bytes()
    assert attachment==native and json.loads(attachment)==record
    out=E/'native'/f'{prefix}-mime';out.mkdir(exist_ok=True)
    (out/'inquiry-body.txt').write_bytes(parts[0].get_payload(decode=True));(out/'manri-inquiry.json').write_bytes(attachment)
    checked=[]
    for i,(part,ref) in enumerate(zip(parts[2:],refs)):
        body=part.get_payload(decode=True)
        assert part.get_filename()==ref['name'] and part.get_content_type()==(ref['type'] or 'application/octet-stream')
        assert str(part['Content-ID'])=='<'+ref['id']+'@manri>'
        assert body==base64.b64decode(ref['dataUrl'].split(',',1)[1])
        (out/(str(i+1).zfill(2)+'-'+ref['name'])).write_bytes(body)
        checked.append({'id':ref['id'],'name':part.get_filename(),'type':part.get_content_type(),'bytes':len(body),'entireOriginalEqual':True})
    save_json('native/'+prefix+'-delivery-comparison.json',{'completeOriginalStrings':True,'entireTxtExpected':baseline_text is not None,'emlBytes':len(data),'txtBytes':len(txt),'jsonBytes':len(native),'bodyEqualsEntireTxt':True,'jsonAttachmentEqualsEntireNativeJson':True,'originalAttachments':checked,'mimeDefects':[str(v) for v in message.defects]})
def download_all_clients(page,record,prefix):
    folder=E/'native'/f'{prefix}-original-downloads';folder.mkdir(exist_ok=True)
    first=record['clientReferences'][0]
    page.locator('[data-client-reference="'+first['id']+'"]').click()
    items=[]
    for i,ref in enumerate(record['clientReferences']):
        expect(page.locator('#photo-title')).to_have_text(ref['name'])
        with page.expect_download() as dl:page.locator('#use-photo').click()
        file=dl.value;target=folder/(str(i+1).zfill(2)+'-'+ref['name']);file.save_as(str(target))
        assert file.suggested_filename==ref['name']
        assert target.read_bytes()==base64.b64decode(ref['dataUrl'].split(',',1)[1])
        items.append({'order':i,'id':ref['id'],'downloadName':file.suggested_filename,'bytes':target.stat().st_size,'fullOriginalEqual':True})
        if i<len(record['clientReferences'])-1:page.locator('#next-photo').click()
    assert page.locator('#next-photo').is_disabled()
    screenshot(page,prefix+'-original-preview.jpg')
    page.locator('#close-photo').click()
    save_json('native/'+prefix+'-original-downloads.json',items)
def native_import(page,path):
    if page.locator('#draft-menu').get_attribute('open') is None:page.locator('#draft-menu>summary').click()
    with page.expect_file_chooser() as chooser:page.locator('#import-button').click()
    chooser.value.set_files(str(path))
    expect(page.locator('#export-status')).to_contain_text('已匯入草稿',timeout=30000)
def collect_portfolio(page,prefix):
    page.reload(wait_until='networkidle')
    if page.locator('#home-view').is_hidden():page.locator('.inquiry-back').click()
    for image in page.locator('#gallery img').all():
        image.scroll_into_view_if_needed();image.evaluate('(img)=>img.decode()')
    all_images=page.locator('img').evaluate_all('(nodes)=>nodes.filter(n=>n.src.includes("/assets/")).map(n=>({alt:n.alt,src:n.src,width:n.naturalWidth,height:n.naturalHeight}))')
    original_path=E/'native/before18-180-original-portfolio-metadata.json' if '180' in prefix else R/'evidence/v08/ordinary-evolution-182/native/after18-complete-media.json'
    original=json.loads(original_path.read_text())['images']
    key=lambda v:(v['alt'],urlparse(v['src']).path.rsplit('/',1)[-1],v['width'],v['height'])
    missing=Counter(map(key,original))-Counter(map(key,all_images))
    assert not missing,(prefix,missing)
    records=[]
    for i,source in enumerate(MEDIA[3:]):
        url='http://127.0.0.1:24395/studies/plain-brief-photography/assets/'+source['name']
        encoded=page.evaluate("""async url=>{
          const response=await fetch(url);if(!response.ok)throw new Error('asset '+response.status);
          const bytes=new Uint8Array(await response.arrayBuffer());let binary='';
          for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
          return btoa(binary);
        }""",url)
        body=base64.b64decode(encoded)
        old=R/'evidence/v08/ordinary-cold-172'/('photography-original-media-'+str(i)+'.jpg')
        assert body==(R/source['source']).read_bytes()==old.read_bytes(),(prefix,source['name'])
        p=E/'native'/f'{prefix}-portfolio-original-{i}.jpg';p.write_bytes(body)
        records.append({'file':str(p.relative_to(R)),'original':str(old.relative_to(R)),'bytes':len(body),'fullOriginalBytesEqual':True})
    save_json('native/'+prefix+'-portfolio-media.json',{'all14OriginalMetadataRetained':True,'images':all_images,'completeOriginalAssets':records})
