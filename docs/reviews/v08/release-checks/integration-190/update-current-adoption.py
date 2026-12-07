from pathlib import Path
from datetime import datetime, timezone
import json, re, os, difflib
R = Path('/home/nvidia/ping/productive-ui')
D = R/'docs/reviews/v08/release-checks/integration-190'
E = R/'evidence/v08/release-checks/integration-190'
targets = ['README.md','README.zh-TW.md','docs/reviews/v08/README.md','docs/compare/index.html','docs/evidence/index.html','docs/llms.txt']
a = 'docs/reviews/v08/atlas-cold-189/04-phase2-adoption.md'
m = 'docs/reviews/v08/morrow-cold-194/phase2-conclusion.md'
prefix = 'https://github.com/susuky/productive-ui/blob/main/'
patch = []
records = []
for name in targets:
    p = R/name
    before = p.read_text()
    after = before
    al = os.path.relpath(R/a,p.parent)
    ml = os.path.relpath(R/m,p.parent)
    english = 'The fresh [cold189 package review]('+al+') chooses Productive UI as the default lead for ordinary product UI. It withholds full nine-skill replacement and novice world-class acceptance on its operated Atlas87 result. The [Morrow194 review]('+ml+') withholds sole-Skill and world-class acceptance after the original-art contact-edit failure. Both judgments remain attached to their frozen inputs; the subsequent repairs retain separate evidence.'
    if name == 'README.md':
        anchor = 'The latest [Atlas115 package review]'
        assert after.count(anchor) == 1
        after = after.replace(anchor,english+'\n\nEarlier [Atlas115 package review]')
    elif name == 'README.zh-TW.md':
        anchor = '最新 [Atlas115 套件審查]'
        text = '新的 [cold189 套件審查]('+al+') 願意以 Productive UI 作為日常產品 UI 的主要入口；依其實測 Atlas87，完整取代九個 Skill 與新手世界級結果尚未通過。[Morrow194]('+ml+') 因原創稿件的聯絡資訊修改會破壞關聯，未通過單一 Skill 與世界級驗收。兩次結論保留在各自凍結版本，後續修復另有操作證據。'
        assert after.count(anchor) == 1
        after = after.replace(anchor,text+'\n\n較早的 [Atlas115 套件審查]')
    elif name == 'docs/reviews/v08/README.md':
        anchor = 'The latest package judgment remains [Atlas115 Phase2]'
        assert anchor in after
        after = after.replace(anchor,english+'\n\nThe earlier package judgment [Atlas115 Phase2]',1)
    elif name.endswith('.html'):
        paragraph = '<p>The <a href="'+prefix+a+'">cold189 adoption review</a> chooses Productive UI as the default lead for ordinary product UI, while withholding full nine-skill replacement and novice world-class acceptance on its operated87-point input. <a href="'+prefix+m+'">Morrow194</a> withholds sole-Skill and world-class acceptance after the original-art contact-edit failure. Subsequent repairs keep their own evidence; these sealed judgments stay attached to their exact inputs.</p>'
        section = re.search(r'<section id="current-reviews">[\s\S]*?</section>',after)
        assert section
        text = section.group(0)
        after = after[:section.start()] + text[:-10] + paragraph + '</section>' + after[section.end():]
        if name.endswith('compare/index.html'):
            anchor = '<p>The latest <a href="'+prefix+'docs/reviews/v08/atlas-cold-115/phase2.md">'
            assert after.count(anchor)==1
            after = after.replace(anchor,'<p>Earlier <a href="'+prefix+'docs/reviews/v08/atlas-cold-115/phase2.md">')
        ld = re.search(r'(<script type="application/ld\+json">)(.*?)(</script>)',after)
        data = json.loads(ld.group(2))
        for x in [prefix+a,prefix+m]:
            if x not in data['citation']:data['citation'].append(x)
        after = after[:ld.start(2)] + json.dumps(data,ensure_ascii=False,separators=(',',':')) + after[ld.end(2):]
    else:
        anchor = '- [Current package judgment115]'
        assert after.count(anchor)==1
        text = '- [Cold189 package judgment]('+prefix+a+'): Productive UI as default lead for ordinary product UI; full nine-skill replacement and novice world-class acceptance not passed on the exact87-point Atlas input.\n- [Morrow194 package judgment]('+prefix+m+'): Sole-Skill and world-class acceptance not passed after original-art contact-edit corruption. Sealed inputs, scope and later repair evidence stay distinct.\n'
        after = after.replace(anchor,text+'- [Earlier package judgment115]')
    assert after != before
    oldurls = re.findall(r'https?://[^\s"<>\)]+',before)
    newurls = re.findall(r'https?://[^\s"<>\)]+',after)
    assert all(x in newurls for x in oldurls)
    pre = E/'adoption-preimages'/name
    post = E/'adoption-after'/name
    pre.parent.mkdir(parents=True,exist_ok=True)
    post.parent.mkdir(parents=True,exist_ok=True)
    pre.write_text(before)
    post.write_text(after)
    assert p.read_text()==before
    p.write_text(after)
    patch.extend(difflib.unified_diff(before.splitlines(True),after.splitlines(True),fromfile='a/'+name,tofile='b/'+name))
    records.append({'path':name,'allPriorAbsoluteURLsRetained':True})
(D/'adoption-update.patch').write_text(''.join(patch))
(E/'adoption-update.json').write_text(json.dumps({'at':datetime.now(timezone.utc).isoformat(),'files':records,'scoresChanged':False},indent=2)+'\n')
print('ADOPTION190_UPDATED',len(records))
