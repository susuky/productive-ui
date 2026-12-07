from pathlib import Path
from datetime import datetime, timezone
import json, shutil, difflib, re
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-154'
E=R/'evidence/v08/release-checks/integration-154'
before={};after={}
def update(rel,value):
    p=R/rel;old=p.read_text()
    if value==old:return
    before[rel]=old;after[rel]=value
    for folder,content in [('surface-before',old),('surface-after',value)]:
        q=E/folder/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_text(content)
    p.write_text(value)
for rel in ['docs/compare/index.html','docs/evidence/index.html']:
    old=(R/rel).read_text()
    heading='Latest operated product reviews.' if '/compare/' in rel else 'Read the latest sealed judgments.'
    parsed=BeautifulSoup(old,'html.parser')
    section=next(s for s in parsed.find_all('section') if s.find('h2') and s.h2.get_text()==heading)
    table=section.find('table');rows=[]
    for row in table.tbody.find_all('tr',recursive=False):
        cells=row.find_all(['th','td'],recursive=False)
        link=cells[0].find('a');name=link.get_text()
        name=name.replace(' actual integrated',' ').replace('Atlas139','Atlas 139').replace('Kanso140','Kanso 140').replace('Stillwork47','Stillwork 47').replace('bookshop10','bookshop 10').replace('Bookshop10','Bookshop 10').replace('MANRI13','MANRI 13')
        score=cells[1].get_text()
        world=('Yes' if 'world-class Yes' in cells[2].get_text() else 'No') if len(cells)==3 else cells[3].get_text()
        rows.append(f'<tr><th scope="row"><a href="{link["href"]}">{name}</a></th><td>{score}</td><td>Daily: Yes<br>World-class: {world}</td></tr>')
    markup='<div class="ref-review-results"><table class="ref-comparison ref-current-reviews"><thead><tr><th scope="col">Operated input</th><th scope="col">Score</th><th scope="col">Judgment</th></tr></thead><tbody>'+'\n'.join(rows)+'</tbody></table></div>'
    start=old.index('<section',old.index('<main'));section_start=old.rfind('<section',0,old.index(heading));section_end=old.index('</section>',section_start)+len('</section>')
    source=old[section_start:section_end]
    replacement,count=re.subn(r'<div\b[^>]*>\s*<table>[\s\S]*?</table>\s*</div>',lambda _:markup,source,count=1)
    assert count==1,rel
    revised=old[:section_start]+replacement+old[section_end:]
    # These sentences were introduced in this release; the sealed reports remain unchanged.
    for a,b in [
      ('contains455','contains 455'),('preserves33','preserves 33'),('retains33','retains 33'),('Its8.08','Its 8.08'),
      ('preserves18','preserves 18'),('retains18','retains 18'),('notes,23','notes, 23'),('its86','its 86'),
      ('seals95/93/99.5 for47/10/13','seals 95/93/99.5 for 47/10/13'),
      ('entries are48/11/14','entries are 48/11/14'),('preceding47/10/13','preceding 47/10/13'),
      ('Current48/11/14','Current 48/11/14'),('preserves11','preserves 11'),('and22 timestamps','and 22 timestamps'),
      ('from340px to701.7px','from 340px to 701.7px')]:
        revised=revised.replace(a,b)
    update(rel,revised)
rel='docs/reference.css';css=(R/rel).read_text()
assert '.ref-current-reviews' not in css
css+='\n/* Current judgments fit the viewport with their original score and verdict together. */\n.ref-current-reviews{font-size:14px;min-width:0}\n.ref-current-reviews th:first-child{width:42%}\n.ref-current-reviews th:nth-child(2){width:20%}\n.ref-current-reviews td{white-space:normal;overflow-wrap:anywhere}\n.ref-current-reviews td:nth-child(2){white-space:nowrap;overflow-wrap:normal}\n@media(max-width:600px){.ref-current-reviews{font-size:14px}.ref-current-reviews th,.ref-current-reviews td{padding:12px 5px}.ref-current-reviews th:first-child{width:42%}}\n'
update(rel,css)
rel='docs/work/index.html';old=(R/rel).read_text()
assert 'assets/stillwork45.jpg' in old
new=old.replace('assets/stillwork45.jpg','assets/stillwork48.png').replace("Stillwork's conversation list and complete selected conversation","Stillwork's complete multilingual document, note navigation and available writing space")
update(rel,new)
src=R/'evidence/v08/ordinary-evolution-141/ab-still-a-settled-1440.png'
dst=R/'docs/work/assets/stillwork48.png';assert src.is_file() and not dst.exists();shutil.copyfile(src,dst);assert src.read_bytes()==dst.read_bytes()
selector=D/'select-release.py';text=selector.read_text();assert "'docs/reference.css'" not in text
text=text.replace("singles=['README.md'","singles=['docs/reference.css','docs/work/assets/stillwork48.png','README.md'")
selector.write_text(text)
first=E/'surface-first-pass';first.mkdir()
for name in ['compare-1440.jpg','compare-390.jpg','evidence-1440.jpg','evidence-390.jpg','publication-browser.json','publication-browser.log']:
    p=E/name
    if p.exists():shutil.copyfile(p,first/name)
patch=''.join(''.join(difflib.unified_diff(before[p].splitlines(True),after[p].splitlines(True),fromfile='before/'+p,tofile='after/'+p)) for p in before)
(D/'surface-correction.patch').write_text(patch)
record={'at':datetime.now(timezone.utc).isoformat(),'finding':'Direct image inspection found missing table padding on comparison and an offscreen daily/world judgment on phone evidence. Existing first browser captures remain preserved.','changedFiles':list(before),'currentTableColumns':3,'originalScoresAndLinksPreserved':True,'workCover':{'source':str(src.relative_to(R)),'destination':str(dst.relative_to(R)),'fullBytesEqual':True,'bytes':dst.stat().st_size},'firstBrowserDirectory':str(first.relative_to(R))}
(E/'surface-correction.json').write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n')
print('PUBLICATION154_SURFACE_CORRECTED',len(before),dst.stat().st_size,flush=True)
