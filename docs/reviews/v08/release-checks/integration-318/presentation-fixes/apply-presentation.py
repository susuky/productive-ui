from pathlib import Path
from html import escape
from html.parser import HTMLParser
import copy, json, re, shutil, posixpath

W=Path('.artifacts/integration-318-exact-source')
E=Path('evidence/v08/release-checks/integration-318/presentation-fixes')
E.mkdir(parents=True,exist_ok=True)
paths=['docs/cases/index.html','docs/cases/product-data.js','README.md']
for rel in paths:
    p=E/'before'/rel;p.parent.mkdir(parents=True,exist_ok=True)
    assert not p.exists()
    shutil.copy2(W/rel,p)

data_path=W/'docs/cases/product-data.js'
data=json.loads(data_path.read_text().removeprefix('export const cases = ').strip().removesuffix(';'))
original=copy.deepcopy(data)
new_publications={
'atlas':{
 'release':'independent-refinement-314',
 'capture':'Same complete 108-record workspace, three original files and pending plan. Matched Today images retain the second-build composition; the final fifth-build controls and source lineage are recorded in the handoff.',
 'changes':[
  'Separate the active workout from progress and history while keeping the full workout identity, exercise previews and native controls.',
  'Keep More actions within the visual viewport, move focus into the menu and return focus with Escape.',
  'Reveal the focused recorded-set field around the existing toolbar, bottom navigation and live save feedback.'
 ],
 'checks':[
  'The original 108 records, three original media files and unfinished plan survive native import, complete export and whole-browser/server cold offline.',
  'Native keyboard, touch, text Undo/Redo and set Delete/Undo delete retain complete original business values.',
  'New six-set, 32-minute work survives two empty restores; the final workspace contains 119 records, four media files and the original plan draft.'
 ],
 'kept':'Complete original records, workout notes, media bytes, pending plan fields, units and native relationships.',
 'iteration':'The original menu overflow and live-save focus obstruction are preserved with the corrected native controls.',
 'method':'Complete native UI work, whole-browser/server cold offline, original media opening and two empty native restores on the frozen integration312 baseline and candidate314.',
 'review':'Implementation and native-work evidence for frozen candidate314, with original failures and source/build lineage retained.',
 'currentEvidence':[
  {'label':'Candidate314 complete handoff','href':'../reviews/v08/actual-refinement-314/HANDOFF.md'},
  {'label':'Candidate314 original evidence and final controls','href':'../reviews/v08/actual-refinement-314/EVIDENCE-INDEX.md'},
  {'label':'Candidate314 exact source and build','href':'../reviews/v08/actual-refinement-314/source-freeze.json'}
 ]},
'kanso':{
 'release':'independent-refinement-323',
 'capture':'Same complete 14-note workspace, 10 original attachments, versions and unfinished capture. Normal, enlarged-text and native Chrome 200% views retain the original long note.',
 'changes':[
  'Bring the native caret back into view after navigation keys, including Ctrl+Home after manual reading.',
  'Keep formatting controls and the existing More panel within the actual narrow Chrome 200% surface.',
  'Retain the complete identifying title in the existing active-note header and show the paragraph control by name.'
 ],
 'checks':[
  'All 14 original notes, their complete history, 10 attachments and the unfinished capture with its pending file survive native reading and whole-browser/server cold offline.',
  'Native Ctrl+Home, ordinary navigation, trusted touch, Tab focus and complete long-note Undo/Redo pass on the corrected surface.',
  'A complete new 41-block business note and its versions survive two empty restores; the final workspace contains 15 notes with all original work retained.'
 ],
 'kept':'Complete original notes, identifying titles, versions, relations, aliases, attachment bytes and unfinished capture with its pending file.',
 'iteration':'The original offscreen caret and narrow Chrome 200% toolbar overflow remain in the before/after record.',
 'method':'The same frozen308 original workspace, complete native keyboard/touch work, actual Chrome 200% zoom, whole-browser/server cold offline and two empty native restores.',
 'review':'Sealed implementation and native-work evidence for frozen candidate323; the original failures and independent313 report remain available.',
 'currentEvidence':[
  {'label':'Candidate323 sealed implementation','href':'../reviews/v08/actual-refinement-323/IMPLEMENTATION-SEALED.md'},
  {'label':'Candidate323 complete before/after gallery','href':'../reviews/v08/actual-refinement-323/before-after-gallery.html'},
  {'label':'Candidate323 complete evidence index','href':'../reviews/v08/actual-refinement-323/EVIDENCE-INDEX.md'}
 ]}
}
for product in data:
    if product['id'] not in new_publications:continue
    key=product['id'];number='314' if key=='atlas' else '323'
    current=[v for v in product['views'] if v['id'].startswith(key+'-refinement'+number+'-')]
    defaults={size:next(v['id'] for v in current if '-'+size+'-' in v['id'] and v['id'].endswith('-normal')) for size in ('desktop','phone')}
    old=product.get('currentPublication',{})
    meta=copy.deepcopy(new_publications[key])
    current_evidence=meta.pop('currentEvidence')
    evidence=[]
    for item in current_evidence+product.get('evidence',[])+old.get('evidence',[]):
        if item['href'] not in {x['href'] for x in evidence}:evidence.append(item)
    product.update({k:v for k,v in meta.items() if k!='release'})
    product['evidence']=evidence
    product['defaultViews']=defaults
    product['currentPublication']={
        **meta,
        'report':product['report'],'task':product['task'],
        'beforeCommit':product['beforeCommit'],'afterCommit':product['afterCommit'],
        'viewIds':[v['id'] for v in current],'defaultViews':defaults,
        'evidence':evidence
    }
data_path.write_text('export const cases = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
atlas=next(p for p in data if p['id']=='atlas')
view=next(v for v in atlas['views'] if v['id']==atlas['defaultViews']['desktop'])
p=W/'docs/cases/index.html';s=p.read_text()
options=''.join('<option value="'+escape(v['id'],quote=True)+'">'+escape(v['label'])+'</option>' for v in atlas['views'])
s,n=re.subn(r'(<select id="view-select">)[\s\S]*?(</select>)',lambda m:m[1]+options+m[2],s,count=1);assert n==1
def inner(identifier,content):
    global s
    pattern=r'(<(?P<tag>[a-z0-9]+)\b[^>]*\bid="'+re.escape(identifier)+r'"[^>]*>)[\s\S]*?(</(?P=tag)>)'
    s,n=re.subn(pattern,lambda m:m[1]+content+m[3],s,count=1);assert n==1,identifier
for identifier,value in {
 'product-title':atlas['title'],'product-task':atlas['task'],'capture-note':view.get('note',atlas['capture']),
 'preserved':atlas['kept'],'iteration':atlas['iteration'],'method':atlas['method'],'review-verdict':atlas['review']
}.items():inner(identifier,escape(value))
for identifier in ('changes','checks'):
    inner(identifier,''.join('<li>'+escape(v)+'</li>' for v in atlas[identifier]))
inner('revisions','<dt>Before revision</dt><dd>'+escape(view['beforeRevision'])+'</dd><dt>After revision</dt><dd>'+escape(view['afterRevision'])+'</dd>')
inner('evidence-links',''.join('<a href="'+escape(v['href'],quote=True)+'">'+escape(v['label'])+'</a>' for v in atlas['evidence']))
report='https://github.com/susuky/productive-ui/blob/main/'+posixpath.normpath('docs/cases/'+atlas['report'])
s,n=re.subn(r'(<a\b[^>]*\bid="report-link"[^>]*\bhref=")[^"]*',lambda m:m[1]+escape(report,quote=True),s,count=1);assert n==1
s=re.sub(r'(<noscript>[\s\S]*?<li><a href=")[^"]*(">Training Atlas</a> — )[^<]*',lambda m:m[1]+report+m[2]+escape(atlas['task']),s,count=1)
p.write_text(s)

p=W/'README.md';readme=p.read_text();start=readme.index('## Latest operated results');end=readme.index('<details>',start);before=readme[start:end];updated=before
replacements={
 'Six-product319':'Six-product refinement 319','Atlas314':'Atlas 314','Kanso323':'Kanso 323',
 'Chrome200%':'Chrome zoom at 200%','Cue/Shoe316':'Cue/Shoe 316','its22.5/25':'its 22.5/25',
 'Independent315':'Independent review 315','exact309':'exact 309','Stillwork85':'Stillwork 85',
 'Borrowed90':'Borrowed 90','Morrow94':'Morrow 94','MANRI90':'MANRI 90','Frame96':'Frame 96',
 'Bookshop97':'Bookshop 97','Atlas/Kanso313':'Atlas/Kanso 313','Package321':'Package 321','320px':'320 px'
}
for old,new in replacements.items():updated=updated.replace(old,new)
assert re.findall(r'\d+(?:\.\d+)?',before)==re.findall(r'\d+(?:\.\d+)?',updated)
p.write_text(readme[:start]+updated+readme[end:])

class Select(HTMLParser):
    def __init__(self):super().__init__();self.active=False;self.values=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='select':self.active=a.get('id')=='view-select'
        if tag=='option' and self.active:self.values.append(a['value'])
    def handle_endtag(self,tag):
        if tag=='select':self.active=False
parsed=Select();parsed.feed(s)
assert parsed.values==[v['id'] for v in atlas['views']]
checks={'staticAtlasOptions':len(parsed.values),'staticFirstView':parsed.values[0],'allViewObjectsUnchanged':all(old['views']==new['views'] for old,new in zip(original,data)),'readmeNumericValuesUnchanged':True,'defaults':{p['id']:p['defaultViews'] for p in data if p['id'] in new_publications}}
assert checks['allViewObjectsUnchanged']
for rel in paths:
    p=E/'after'/rel;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(W/rel,p)
(E/'parse-check.json').write_text(json.dumps(checks,indent=2))
print(json.dumps(checks,indent=2))
