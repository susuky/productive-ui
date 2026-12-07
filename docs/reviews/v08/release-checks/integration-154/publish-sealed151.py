from pathlib import Path
from datetime import datetime, timezone
import json, re, difflib, shutil
from bs4 import BeautifulSoup
R=Path('/home/nvidia/ping/productive-ui')
D=R/'docs/reviews/v08/release-checks/integration-154'
E=R/'evidence/v08/release-checks/integration-154'
seal=json.loads((R/'docs/reviews/v08/ordinary-cold-151/phase1-seal.json').read_text())
assert seal['scores']=={'Stillwork':84,'頁邊':90,'MANRI':90} and seal['phase2_performed'] is False
assert (R/'docs/reviews/v08/ordinary-cold-151/driver-exit.json').is_file()
before={};after={}
def update(rel,new):
    p=R/rel;old=p.read_text()
    if old==new:return
    before[rel]=old;after[rel]=new
    for directory,content in [('sealed151-before',old),('sealed151-after',new)]:
        q=E/directory/rel;q.parent.mkdir(parents=True,exist_ok=True);q.write_text(content)
    p.write_text(new)
report='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-151/phase1-report.md'
en='Independent151 seals **84/90/90** for those current48/11/14 inputs: daily adoption Yes and world-class No for all three. Its complete original documents, conversations, reservations, unfinished drafts, actual receipts and complete native EML survive fresh transfer and whole-browser cold offline edits. The remaining deductions concern long-title and enlarged-header proportions, first-contact hierarchy and character-level Undo. Every Redo and full saved-content comparison passes. [Read the complete original151 report](docs/reviews/v08/ordinary-cold-151/phase1-report.md).'
zh='Independent151 對目前48／11／14封存 **84／90／90**：三者均日常採用 Yes、世界級 No。自行建立的完整文件、對話、預留、未完成草稿、實際收據與完整原生 EML，皆通過全新搬移及整個瀏覽器關閉後的離線編輯。扣分集中在長標題與放大頁首比例、首次進入的層級，以及每次 Undo 只退一個字元。全部 Redo 與完整儲存內容比較通過。[完整151原始報告](docs/reviews/v08/ordinary-cold-151/phase1-report.md)。'
for rel in ['README.md','README.zh-TW.md','docs/reviews/v08/README.md']:
    old=(R/rel).read_text();new=old
    variants=[('Stillwork47','Stillwork 48','84'),('頁邊 bookshop10','頁邊 bookshop 11','90'),('頁邊書店10','頁邊書店11','90'),('MANRI13','MANRI 14','90')]
    for prior,label,score in variants:
        pattern=r'^\| \['+re.escape(prior)+r'\]\([^)]*ordinary-cold-136/report\.phase1\.md\)[^\n]*$'
        found=re.search(pattern,new,re.M)
        if not found:continue
        prefix='docs/reviews/v08/' if not rel.startswith('docs/') else ''
        verdict='日常採用 Yes；世界級 No' if rel.endswith('zh-TW.md') else 'Daily Yes; world-class No'
        row=f'| [{label}]({prefix}ordinary-cold-151/phase1-report.md) | {score}/100 | {verdict} |' if rel!='docs/reviews/v08/README.md' else f'| [{label}]({prefix}ordinary-cold-151/phase1-report.md) | {score}/100 | Yes | No |'
        new=new[:found.start()]+row+new[found.end():]
    if rel=='README.md':
        oldtail='Independent151 is operating these successors with its own full workload. Their new score will belong to that separate review.'
        assert oldtail in new;new=new.replace(oldtail,en)
    elif rel.endswith('zh-TW.md'):
        oldtail='Independent151 正以自行建立的完整資料操作新版，後續成績將對應這次獨立審查。'
        assert oldtail in new;new=new.replace(oldtail,zh)
    else:
        new=new.replace('sealed149/150 reviews','sealed149/150/151 reviews')
        oldtail='Independent151 is operating these successors.'
        assert oldtail in new
        new=new.replace(oldtail,en.replace('(docs/reviews/v08/','('))
    update(rel,new)
for rel in ['docs/compare/index.html','docs/evidence/index.html']:
    old=(R/rel).read_text();soup=BeautifulSoup(old,'html.parser')
    heading='Latest operated product reviews.' if '/compare/' in rel else 'Read the latest sealed judgments.'
    section=next(s for s in soup.find_all('section') if s.find('h2') and s.h2.get_text()==heading)
    for row,label,score in zip(section.select('tbody tr')[2:],['Stillwork 48','頁邊 bookshop 11','MANRI 14'],['84/100','90/100','90/100']):
        link=row.find('a');link['href']=report;link.string=label
        cells=row.find_all(['th','td'],recursive=False);cells[1].string=score;cells[2].clear();cells[2].append('Daily: Yes');cells[2].append(soup.new_tag('br'));cells[2].append('World-class: No')
    target=next(p for p in section.find_all('p') if p.get_text().startswith('Ordinary136'))
    target.clear()
    target.append('Earlier ordinary136 records 95/93/99.5 for 47/10/13. Independent151 now seals 84/90/90 for current48/11/14, with daily adoption Yes and world-class No for each. Its complete native documents, drafts, reservations, real receipts and EML survive fresh import and whole-browser cold offline work. Remaining deductions concern long titles, enlarged headers, entry hierarchy and character-level Undo; every Redo passes. ')
    a=soup.new_tag('a',href=report);a.string='Original151 report and every deduction';target.append(a)
    target.append('. ')
    a=soup.new_tag('a',href='https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/ordinary-cold-136/report.phase1.md');a.string='Previous136 report';target.append(a)
    # Replace only the current section so earlier archived comparison text stays intact.
    at=old.index(heading);start=old.rfind('<section',0,at);end=old.index('</section>',at)+len('</section>')
    new=old[:start]+str(section)+old[end:]
    if '/evidence/' in rel:
        block=re.search(r'<script type="application/ld\+json">([\s\S]*?)</script>',new)
        data=json.loads(block.group(1))
        if report not in data['citation']:data['citation'].append(report)
        new=new[:block.start(1)]+json.dumps(data,ensure_ascii=False,separators=(',',':'))+new[block.end(1):]
    update(rel,new)
rel='docs/llms.txt';old=(R/rel).read_text();needle='- [Ordinary136]'
assert needle in old
line=f'- [Stillwork48, bookshop11 and MANRI14, independent151]({report}): 84/90/90, daily adoption Yes and world-class No for each. Full native data, real receipts and entire EML bytes survive fresh imports and true cold offline editing. Original proportional, hierarchy and Undo-grouping deductions remain public.\n'
update(rel,old.replace(needle,line+needle,1))
rel=str((D/'README.md').relative_to(R));new=(R/rel).read_text()
new=re.sub(r'^\| Stillwork .*$', '| Stillwork |48, full available desktop writing height. |[151 operates48:84/100](../../ordinary-cold-151/phase1-report.md), daily Yes, world-class No. |',new,flags=re.M)
new=re.sub(r'^\| Bookshop .*$', '| Bookshop |11, bounded artwork, complete titles and readable enlarged staff action. |[151 operates11:90/100](../../ordinary-cold-151/phase1-report.md), daily Yes, world-class No. |',new,flags=re.M)
new=re.sub(r'^\| MANRI .*$', '| MANRI |14, complete footer labels and refined narrow typography. |[151 operates14:90/100](../../ordinary-cold-151/phase1-report.md), daily Yes, world-class No. |',new,flags=re.M)
new=new.replace('Ongoing Atlas153, Kanso155 and ordinary151 work is outside this release\'s selected file set.','The sealed ordinary151 review is included in full. Ongoing Atlas153, Kanso155 and ordinary156 implementation is outside this release\'s selected file set.')
new+='\n## Sealed ordinary151 and observed publication correction\n\nIndependent151 fixes its original 84/90/90 scores before implementation156 begins. Its complete documents, drafts, receipt downloads, actual EML attachment and cold offline operations remain available with the exact nine Undo observations. All Redo commands and complete saved-content comparisons pass. The previous136 scores remain attached to their original47/10/13 inputs.\n\nDirect inspection of the first publication frames found missing comparison-table spacing and phone evidence columns offscreen. [The scoped surface correction](surface-correction.patch) keeps each product, original score and judgment together at both widths. The first frames remain retained. Stillwork’s work-index cover now uses the actual settled complete-document image from141, copied unchanged. [The sealed151 publication update](sealed151-current.patch) updates current tables and source citations without rewriting either review.\n'
update(rel,new)
selector=D/'select-release.py';new=selector.read_text()
new=new.replace("'ordinary-cold-136',","'ordinary-cold-136','ordinary-cold-151',",1)
new=new.replace("'ordinary-cold-151/'","'ordinary-evolution-156/'")
new=new.replace('134/135/136/149/150 reports','134/135/136/149/150/151 reports').replace('Active151/153/155','Active153/155/156')
selector.write_text(new)
verify=D/'verify-publication-surface.py';new=verify.read_text()
new=new.replace("assert '8.08/10' in raw and '86/100' in raw","assert '8.08/10' in raw and '86/100' in raw and 'ordinary-cold-151/phase1-report.md' in raw")
new=new.replace("assert len(rows)==5 and '8.08/10' in rows[0] and '86/100' in rows[1],rows","assert len(rows)==5 and all(score in row for row,score in zip(rows,['8.08/10','86/100','84/100','90/100','90/100'])),rows")
new=new.replace("for term in ['atlas-cold-149','kanso-cold-150','skill-evolution-152']","for term in ['atlas-cold-149','kanso-cold-150','ordinary-cold-151','skill-evolution-152']")
verify.write_text(new)
first=E/'surface-corrected-before151';first.mkdir()
for name in ['compare-1440.jpg','compare-390.jpg','evidence-1440.jpg','evidence-390.jpg','publication-browser.json','publication-browser.log']:
    p=E/name
    if p.exists():shutil.copyfile(p,first/name)
patch=''.join(''.join(difflib.unified_diff(before[p].splitlines(True),after[p].splitlines(True),fromfile='before/'+p,tofile='after/'+p)) for p in before)
(D/'sealed151-current.patch').write_text(patch)
(E/'sealed151-current.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'originalSeal':seal,'changedFiles':list(before),'originalReportsUnchanged':True,'latestScores':[84,90,90],'implementation156Excluded':True},ensure_ascii=False,indent=2)+'\n')
print('SEALED151_CURRENT_UPDATED',len(before),flush=True)
