from pathlib import Path
import asyncio,json,collections,struct
from playwright.async_api import async_playwright,expect
R=Path('/home/nvidia/ping/productive-ui');E=R/'evidence/v08/actual-refinement-257'
def archive(p):
 b=p.read_bytes();o=len(b'TRAINING-ATLAS-BACKUP\n');l=int.from_bytes(b[o:o+4],'little');h=json.loads(b[o+4:o+4+l]);s=o+4+l+36
 rows=[x['value'] for x in map(json.loads,b[s:s+h['entries'][0]['byteLength']].decode().splitlines()) if x.get('type')=='record']
 return {'file':p.name,'recordCount':h['recordCount'],'media':[{'name':x['name'],'mime':x.get('mimeType'),'bytes':x['byteLength']} for x in h['entries'] if x['type']=='media']},rows
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.connect_over_cdp('http://127.0.0.1:25223');c=b.contexts[0];c.set_default_timeout(20000);p=next(p for p in c.pages if p.url.startswith('http://127.0.0.1:25222'));await p.set_viewport_size({'width':1440,'height':900})
  await expect(p.get_by_role('button',name='Synced',exact=True)).to_be_visible()
  for width,height in [(1440,900),(390,844),(320,740)]:
   await p.set_viewport_size({'width':width,'height':height})
   await p.screenshot(path=str(E/('candidate-release-today-'+str(width)+'.png')),full_page=False);(E/('candidate-release-today-'+str(width)+'.txt')).write_text(await p.locator('body').inner_text())
 inputMeta,inputRows=archive(E/'native/input-atlas-after-review-252.atlas');midMeta,_=archive(E/'native/candidate-after-cold.atlas');finalMeta,finalRows=archive(E/'native/restored-final.atlas')
 sourceMedia=collections.Counter((x['name'],x['mime'],x['bytes']) for x in inputMeta['media']);finalMedia=collections.Counter((x['name'],x['mime'],x['bytes']) for x in finalMeta['media'])
 finalById={(x['kind'],x['id']):x for x in finalRows}
 noteChecks=[{'name':x['data'].get('name'),'fullOriginalPrefixRetained':str(finalById[(x['kind'],x['id'])]['data'].get('note','')).startswith(str(x['data'].get('note','')))} for x in inputRows if x['kind']=='sessions']
 result={'input':inputMeta,'afterColdExport':midMeta,'freshRestoreFinalExport':finalMeta,'originalMediaMetadataRetained':sourceMedia==finalMedia,'allOriginalRecordIdsPresent':all((x['kind'],x['id']) in finalById for x in inputRows),'sessionOriginalNotes':noteChecks,'recovery':json.loads((E/'restored-originals-and-recovery.json').read_text())}
 (E/'native-final-inventory.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
 assert finalMeta['recordCount']==91 and len(finalMeta['media'])==3 and result['originalMediaMetadataRetained'] and all(x['fullOriginalPrefixRetained'] for x in noteChecks)
 print(json.dumps(result,ensure_ascii=False))
asyncio.run(main())
