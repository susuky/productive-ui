from pathlib import Path
from datetime import datetime,timezone
import json,shutil,subprocess,re
repo=Path('/home/nvidia/ping/productive-ui')
raw=repo/'evidence/v08/home-27-followup';docs=repo/'docs/reviews/v08/release-checks/home-27'
raw.mkdir(exist_ok=True);docs.mkdir(exist_ok=True)
core=['docs/demo/demo.css','docs/demo/demo.js','docs/demo/finish.css','docs/demo/index.html','docs/demo/sw.js','docs/demo/v08.css','docs/index.html','docs/home.css','docs/site.css']
for rel in core:
 target=raw/'source-before'/rel;target.parent.mkdir(parents=True,exist_ok=True);assert not target.exists();shutil.copy2(repo/rel,target)
def observe(label):
 records=[]
 for w,h in [(1440,900),(390,640)]:
  context=pui_browser.new_context(viewport={'width':w,'height':h})
  try:
   page=context.new_page();page.goto('http://127.0.0.1:5840/demo/?scene=editor&mode=after',wait_until='networkidle')
   field=page.locator('#notes-search');field.wait_for(state='visible')
   values=field.evaluate("""el=>{let p=el,bg='';while(p){const c=getComputedStyle(p).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'){bg=c;break}p=p.parentElement}return{foreground:getComputedStyle(el,'::placeholder').color,background:bg,placeholder:el.placeholder,value:el.value,box:el.getBoundingClientRect().toJSON()}}""")
   def luminance(value):
    nums=[int(x)/255 for x in re.findall(r'\d+',value)[:3]]
    linear=[x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in nums]
    return sum(a*b for a,b in zip(linear,[.2126,.7152,.0722]))
   a,b=luminance(values['foreground']),luminance(values['background'])
   values['contrastRatio']=round((max(a,b)+.05)/(min(a,b)+.05),3)
   values['viewport']={'width':w,'height':h};values['phase']=label
   page.screenshot(path=str(raw/f'{label}-search-{w}x{h}.png'))
   records.append(values)
  finally:context.close()
 return records
before=observe('before')
p=repo/'docs/demo/v08.css';text=p.read_text();old='.note-search input::placeholder{color:#68788d;opacity:1}';assert text.count(old)==1
p.write_text(text.replace(old,'.note-search input::placeholder{color:#526246;opacity:1}',1))
p=repo/'docs/demo/index.html';text=p.read_text();assert '?v=26' in text;p.write_text(text.replace('?v=26','?v=27'))
p=repo/'docs/demo/sw.js';text=p.read_text();assert 'stillwork-offline-home-26' in text
p.write_text(text.replace('stillwork-offline-home-26','stillwork-offline-home-27').replace('?v=25','?v=27'))
after=observe('after')
for item in after:assert item['contrastRatio']>=4.5,item
for rel in core:
 target=raw/'source-after'/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(repo/rel,target)
result={'observedAt':datetime.now(timezone.utc).isoformat(),'trigger':'Check run 47548864321 on release 9ac80506: actual note-search placeholder contrast4.17.','before':before,'after':after,'inputContentAndGeometryUnchanged':all(a['value']==b['value'] and a['placeholder']==b['placeholder'] and a['box']==b['box'] for a,b in zip(before,after)),'browserContextsClosed':4}
(raw/'placeholder-before-after.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
assert result['inputContentAndGeometryUnchanged']
print('HOME27_MATCHED_PLACEHOLDER',json.dumps(result,ensure_ascii=False))
