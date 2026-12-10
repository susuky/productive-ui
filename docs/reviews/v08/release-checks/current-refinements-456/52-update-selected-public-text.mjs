import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {cases} from '../../../../../docs/cases/product-data.js';

const r='docs/reviews/v08/release-checks/current-refinements-456';
const e='evidence/v08/release-checks/current-refinements-456';
const receipt=e+'/52-selected-public-text.json';
const base='https://github.com/susuky/productive-ui/blob/main/';
const site='https://susuky.github.io/productive-ui/';
assert.ok(!fs.existsSync(receipt),'Observe the existing 52 receipt before repeating this mutation.');
for(const name of ['49-selected-products.json','37-selected-landing.json','51-reviewed-482-integration.json'])
 assert.ok(fs.statSync(e+'/'+name).isFile(),name);
assert.ok(fs.statSync('evidence/v08/skill-replay-496/SHIPPING.json').isFile());
const selection=JSON.parse(fs.readFileSync(r+'/FINAL-PRODUCT-SELECTION.json','utf8'));
const skill=JSON.parse(fs.readFileSync(r+'/FINAL-SKILL496-INPUT.json','utf8'));
const currentShippingCheck=JSON.parse(fs.readFileSync('evidence/v08/skill-replay-496/PROJECT-CHECK.json','utf8'));
assert.equal(currentShippingCheck.candidate,496);assert.equal(currentShippingCheck.code,0);
assert.equal(skill.candidate,496);assert.equal(skill.files,68);assert.equal(skill.bytes,799148);
assert.equal(skill.priorIndependentSourceReview.candidate,489);
assert.equal(skill.priorIndependentSourceReview.reviewer,491);
assert.equal(skill.priorIndependentSourceReview.soleStandingAllNine,true);
const current=['atlas','kanso'].map(id=>{
 const item=cases.find(c=>c.id===id),selected=selection.current.find(c=>c.id===id);
 assert.ok(item&&selected);assert.equal(item.currentPublication.release,selected.release);
 assert.equal(item.currentPublication.review,selected.publication.review);
 assert.ok(item.currentPublication.study?.description);
 return item;
});
const files=['README.md','README.zh-TW.md','docs/llms.txt','docs/reviews/v08/README.md','docs/evidence/index.html',r+'/README.md',r+'/INTEGRATION-SCOPE.json'];
const originals=new Map(files.map(file=>[file,fs.readFileSync(file,'utf8')]));
const updates=new Map();
const once=(text,from,to)=>{assert.equal(text.split(from).length-1,1,'Expected one text anchor: '+from.slice(0,100));return text.replace(from,to);};
const esc=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const github=relative=>base+relative;
const reportFile=publication=>{
 assert.ok(publication.report.startsWith('../reviews/'));
 return 'docs/'+publication.report.slice(3);
};
const source486='docs/reviews/v08/skill-observations-486';
const source489='docs/reviews/v08/skill-stitch-contract-489';
const source494='docs/reviews/v08/skill-capture-frame-494';
const source496='docs/reviews/v08/skill-replay-496';
const review491='docs/reviews/v08/skill-cold-491';
const review482='docs/reviews/v08/kanso-cold-482';
const specialty477='docs/reviews/v08/specialties-cold-477/AUTHORING-REPORT.md';
const launcher481='docs/reviews/v08/skill-toolkit-481/REPORT.md';
const skillEn="The shipping [68-file Skill 496](docs/reviews/v08/skill-replay-496/REPORT.md) contains **799,148 bytes**. [Independent source reviewer 498](docs/reviews/v08/final-skill-cold-498/REVIEW.md) chooses installation, primary use, sole standing design instructions and removal of all nine overlapping entries, retaining official engines, services and licensed materials. The reviewer fully read 44 of 68 files, including all 35 references and eight implementations; its [exact scope](evidence/v08/final-skill-cold-498/READ-SCOPE.json) and [original sole/remove-nine No response](docs/reviews/v08/final-skill-cold-498/FIRST-RESPONSE.md) remain public. One capture helper changes from 494 and 67 files remain identical. The [actual offline presentation replay](evidence/v08/skill-replay-496/ACTUAL-REPLAY.json) retains the 390 × 568 viewport and source scroll, reduces geometry differences from 11 to 0, and verifies offline at the unchanged 0.001 CSS px criterion. The [earlier 491 assessment](docs/reviews/v08/skill-cold-491/REVIEW.md) remains attributed to frozen 489.";
const skillZh="目前 [Skill 496 完整套件](docs/reviews/v08/skill-replay-496/REPORT.md)為 **68 檔、799,148 B**。[獨立來源審查 498](docs/reviews/v08/final-skill-cold-498/REVIEW.md)選擇安裝、主力、唯一常駐入口及移除九套重疊指令，保留官方引擎、服務與授權素材。審查完整閱讀 44／68 檔，包含全部 35 份 reference 與八份實作；[精確閱讀範圍](evidence/v08/final-skill-cold-498/READ-SCOPE.json)及[最初 sole／remove-nine 的 No](docs/reviews/v08/final-skill-cold-498/FIRST-RESPONSE.md)完整保留。相較 494 只改一份 capture helper，其餘 67 檔完全相同。[實際離線回放](evidence/v08/skill-replay-496/ACTUAL-REPLAY.json)保留 390 × 568 viewport 與來源捲動位置，幾何差異由 11 降至 0，在原有 0.001 CSS px 判準下驗證 offline 為 true；[較早的 491 判斷](docs/reviews/v08/skill-cold-491/REVIEW.md)仍屬於 frozen 489。";
const routeEn="The executed work retains its source versions: [469 actual workflow learning](docs/reviews/v08/learning-cold-469/RESULT.md) belongs to 468; [477 specialty tasks](docs/reviews/v08/specialties-cold-477/AUTHORING-REPORT.md) to 476; [the intact official launcher and engine 4.13.1](docs/reviews/v08/skill-toolkit-481/REPORT.md) to 481; [backdrop and motion observation](docs/reviews/v08/skill-observations-486/REPORT.md) to 486; and [the current official Stitch field correction](docs/reviews/v08/skill-stitch-contract-489/REPORT.md) to 489. The two independent 486 source decisions remain visible: [482 chose sole standing use](docs/reviews/v08/kanso-cold-482/SKILL.md), while [483 retained the Stitch entry](docs/reviews/v08/atlas-cold-483/SKILL.md) for the field-name finding.";
const routeZh="實際工作保留各自來源：[469 的工作流程學習](docs/reviews/v08/learning-cold-469/RESULT.md)屬於 468；[477 的專業任務](docs/reviews/v08/specialties-cold-477/AUTHORING-REPORT.md)屬於 476；[完整官方 launcher 與 4.13.1 引擎操作](docs/reviews/v08/skill-toolkit-481/REPORT.md)屬於 481；[backdrop 與動態觀察](docs/reviews/v08/skill-observations-486/REPORT.md)屬於 486；[當前官方 Stitch 欄位修正](docs/reviews/v08/skill-stitch-contract-489/REPORT.md)屬於 489。兩份 486 來源判斷都保留：[482 選擇唯一常駐入口](docs/reviews/v08/kanso-cold-482/SKILL.md)，[483 因欄位名稱問題保留 Stitch 入口](docs/reviews/v08/atlas-cold-483/SKILL.md)。";
const rows=[
{
  "label": "Kanso 497 · review 498 · three images",
  "report": "docs/reviews/v08/final-skill-cold-498/KANSO-497-FIRST-VISUAL.md",
  "score": "Image-only: visual 8; try 8; daily intent 8; world-class dimension 7",
  "daily": "Image-only intent 8",
  "world": "No",
  "first": "Three supplied images; no product runtime"
},
{
  "label": "Kanso 490 · review 493",
  "report": "docs/reviews/v08/daily-products-cold-493/KANSO-AFTER-USE.md",
  "score": "Visual 7.7; try 8.0; daily 7.9; world-class dimension 7.5",
  "daily": "Yes",
  "world": "No",
  "first": "Visual 8.1; try 8.0; daily 7.8; world-class dimension 7.6"
},
{
  "label": "Atlas 492 · review 493",
  "report": "docs/reviews/v08/daily-products-cold-493/ATLAS-AFTER-USE.md",
  "score": "Visual 8.0; try 8.2; daily 8.2; world-class dimension 7.8",
  "daily": "Yes",
  "world": "No",
  "first": "Visual 8.0; try 8.2; daily 8.0; world-class dimension 7.7"
},
  {
    "label": "Kanso 485 · review 487",
    "report": "docs/reviews/v08/final-native-cold-487/KANSO-PRODUCT.md",
    "score": "Visual 8.4; workflow 8.6; daily 8.6; world-class dimension 8.1",
    "daily": "Yes",
    "world": "Not yet",
    "first": "Visual 8.4; try 8.5; daily 8.2; world-class dimension 7.8"
  },
  {
    "label": "Atlas 488 · review 487",
    "report": "docs/reviews/v08/final-native-cold-487/ATLAS-PRODUCT.md",
    "score": "Visual 8.1; workflow 8.5; daily 8.4; world-class dimension 8.0",
    "daily": "Yes",
    "world": "Not yet",
    "first": "Visual 8.2; try 8.4; daily 8.1; world-class dimension 7.8"
  },
  {
    "label": "Atlas 480 · review 483",
    "report": "docs/reviews/v08/atlas-cold-483/PRODUCT.md",
    "score": "Craft 8.3; try 8.5; repeated use 8.1",
    "daily": "Repeated-use inclination 8.1",
    "world": "No",
    "first": "Craft 8.4; try 8.5; repeated use 8.0"
  },
  {
    "label": "Kanso 480 · review 482",
    "report": "docs/reviews/v08/kanso-cold-482/PRODUCT.md",
    "score": "8.6/10",
    "daily": "Yes",
    "world": "No",
    "first": "8.4/10"
  },
  {
    "label": "Atlas 473 · review 478",
    "report": "docs/reviews/v08/atlas-cold-478/PRODUCT.md",
    "score": "8.0/10",
    "daily": "Yes",
    "world": "No",
    "first": "Secondary 7.0; primary 8.0"
  }
];
const tableRows=rows.map(row=>'| ['+row.label+']('+row.report+') | '+row.score+' | '+row.daily+' | '+row.world+' |').join('\n')+'\n';
for(const [file,marker,summary,routes] of [
 ['README.md','The installed [60-file package 453]',skillEn,routeEn],
 ['README.zh-TW.md','目前 [Skill 453 公開完整套件]',skillZh,routeZh]
]){
 let text=originals.get(file);
 assert.ok(!text.includes('<!-- selected-source-496 -->'));
 const historical=marker.startsWith('The installed')?'The earlier [60-file package 453]':'較早的 [Skill 453 公開完整套件]';
 text=once(text,marker,'<!-- selected-source-496 -->\n'+summary+'\n\n'+routes+'\n\n'+historical);
 const rowAnchor='| [Atlas 467 · review 471]';
 text=once(text,rowAnchor,tableRows+rowAnchor);
 updates.set(file,text);
}
const currentMd=current.map(item=>{
 const publication=item.currentPublication;
 return '- ['+item.title+' — '+publication.release+']('+site+'cases/'+publication.study.slug+'/): '+publication.study.description+' '+publication.review+' [Exact source and complete work]('+publication.evidence[0].href+'); [reviewed result]('+github(reportFile(publication))+').';
}).join('\n');
const latestHistory=[
"- [Frozen Skill 496 / independent 498](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-skill-cold-498/REVIEW.md): install, primary, sole standing and remove-nine Yes, with official dependencies retained. Complete reading covers 44 of 68 files: SKILL, all 35 references and eight implementations; partial reads 0, unread 24. The original sole/remove-nine No response is unchanged. The reviewer ran zero runtime actions and zero helper commands.",
"- [Kanso 497 / independent 498 image response](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-skill-cold-498/KANSO-497-FIRST-VISUAL.md): three supplied images; visual 8, try 8, daily intent 8 and world-class dimension 7 / No. This is the sealed image-only response; no product operation was performed.",
"- [Kanso 490 / independent 493](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/daily-products-cold-493/KANSO-AFTER-USE.md): Independent review 493 operated exact Kanso 490: visual craft 7.7, desire to try 8.0, daily-use inclination 7.9 / Yes, and world-class dimension 7.5 / No. Its original first scores remain 8.1 / 8.0 / 7.8 / 7.6. The complete working copy continued from 1,594 to 1,682 characters and reloaded exactly; returning to the original retained all 1,594 characters. The compact desktop list metadata collision remains a recorded finishing defect.",
"- [Atlas 492 / independent 493](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/daily-products-cold-493/ATLAS-AFTER-USE.md): Independent review 493 operated exact Atlas 492: visual craft 8.0, desire to try 8.2, daily-use inclination 8.2 / Yes, and world-class dimension 7.8 / No; a non-designer could be happy to ship it. Its original first scores remain 8.0 / 8.2 / 8.0 / 7.7. The complete 2,264-character note continued to 2,558 characters, survived save/reload in both reader and editor, and retained rest 210s and the exact equipment entry. Continue reopened the original workout at 3/5 recorded sets.",
 "- [Skill 496 exact offline replay](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-replay-496/REPORT.md): the same independently reloaded Atlas 492 page retains a 390×568 PNG and scroll (0,220). Frozen 494 has 11 geometry differences and offline false; 496 has zero differences, offline true and verified at the unchanged 0.001 CSS px criterion. Its first offline-false result and two wait timeouts remain preserved.",
 "- [Kanso 485 / independent 487](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-native-cold-487/KANSO-PRODUCT.md): visual craft 8.4, core workflow 8.6, daily-use inclination 8.6 / Yes and world-class dimension 8.1 / not yet. The exact continued working copy reloaded, the original stayed unchanged, and native export retained all 148 original version binaries and all 25 attachments.",
 "- [Atlas 488 / independent 487](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/final-native-cold-487/ATLAS-PRODUCT.md): first visual 8.2; completed visual 8.1, workflow 8.5, daily 8.4 / Yes and world-class dimension 8.0 / not yet. Native plan continuation, exact reschedule, all original versions and all seven media were retained.",
 "- [Atlas 480 / independent 483](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-483/PRODUCT.md): first craft 8.4; completed craft 8.3, desire to try 8.5 and repeated-use inclination 8.1, world-class No. The complete native workspace transferred into an independently empty recipient and its original draft continued to 3,211 characters.",
 "- [Frozen Skill 486 / independent 483](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-483/SKILL.md): install and primary Yes, sole standing and remove-nine No. The current Stitch field-name finding retained that entry. All 68 candidate files and 23 complete official contracts were read; the separate 489 correction preserves this original verdict.",
 "- [Frozen Skill 489 / independent 491](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-cold-491/REVIEW.md): final install, primary, sole standing and remove-nine Yes, with official dependencies retained. The original sole/remove-nine No response remains sealed. Exact scope: 30 full candidate files, 22 full official bodies and six partial readings; no runtime or output score was assigned.",
 "- [Skill 494 viewport capture](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-capture-frame-494/REPORT.md): one capture helper changes over 489. On the same scrolled Atlas 492 page, the original 375×1185 PNG becomes 390×568, matching the recorded viewport; source scroll remains (0,220). Offline presentation differences remain reported as 12 before and 16 after.",
 '- [Kanso 480 / independent 482]('+github(review482+'/PRODUCT.md')+'): first visual craft 8.4/10; completed product 8.6/10, daily Yes, world-class No. The reviewer exported the whole workspace into a separately empty recipient and continued its unfinished draft; all original note content, 148 original version payloads and 26 original media remain accounted for.',
 '- [Atlas 473 / independent 478]('+github('docs/reviews/v08/atlas-cold-478/PRODUCT.md')+'): original secondary-screen first look 7/10; additional primary-screen first look 8/10; completed product 8/10, daily Yes, world-class No. Complete native work, actual Chrome 200%, transfer and continued work are recorded.',
 '- [Kanso 472 / independent 479]('+github('docs/reviews/v08/kanso-cold-479/PRODUCT-FIRST-SCOPE.md')+'): first visual craft 7.6/10, world-class No, from the exact eight-image scope. Its source-adoption decision belongs to Skill 476.',
 '- [Actual specialty tasks 477 on Skill 476]('+github(specialty477)+'): native extension and side panel, complete long-note continuation through worker/browser restarts, capacity failure and retry, 12 actual-component scenarios, 17 states and state-specific return-scroll repair.',
 '- [Official launcher repair 481]('+github(launcher481)+'): the same current official package retains 64 complete file bodies; acquired launcher mode 0600 fails with errno 13, while mode 0711 runs the intact official shell and engine 4.13.1 with --help exit 0. The original checker mistake remains recorded.',
 '- [Skill 486 mechanism observation]('+github(source486+'/REPORT.md')+'): three references changed over 481; 65 other files remain equal. The documented collector observes the actual backdrop and elapsed motion samples; the Kanso 480 reduced-motion finding is retained.',
 '- [Exact Skill 486 / independent 482]('+github(review482+'/SKILL.md')+'): install, primary, sole standing and removal of all nine overlapping instruction entries Yes, with official dependencies retained. Current source-contract inspection follows the sealed Kanso 480 product journey. [Exact reads and initial 481 exposure]('+github(review482+'/SOURCE-SCOPE.md')+').'
].join('\n');
let llms=originals.get('docs/llms.txt');
llms=once(llms,'- [Shipping package 453]','- [Earlier complete package 453]');
const entry='- [Shipping entry]';
const entryStart=llms.indexOf(entry),entryEnd=llms.indexOf('\n',entryStart);
assert.ok(entryStart>=0&&entryEnd>entryStart);
llms=llms.slice(0,entryEnd)+"\n- [Shipping package 496](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-replay-496/REPORT.md): 68 complete files, 799,148 bytes; one capture helper preserves precise source geometry and establishes actual offline replay, with 67 files unchanged from 494. The operated replay verifies at the unchanged 0.001 CSS px criterion. [Prior independent decision 491 on frozen 489](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/skill-cold-491/REVIEW.md): install, primary and sole standing Yes, all nine overlapping entries removed, maintained dependencies retained."+llms.slice(entryEnd);
llms=once(llms,'## Current complete product studies','## Current complete product studies\n\n'+currentMd+'\n\n## Earlier complete product sources');
llms=once(llms,'## Later exact-source reviews and actual learning','## Recent exact-source reviews and executed routes\n\n'+latestHistory+'\n\n## Later exact-source reviews and actual learning');
llms=once(llms,'- [Current nine official-source comparisons]','- [Earlier exact 453 official-source comparisons]');
updates.set('docs/llms.txt',llms);

let register=originals.get('docs/reviews/v08/README.md');
const registerTop='## Selected product sources and shipping Skill 496\n\n'+currentMd+'\n\n'+
'- [Exact 68-file source](skill-replay-496/REPORT.md): 799,148 bytes, one changed capture helper over 494 and 67 unchanged files. [Public manifest](skill-replay-496/PUBLIC-MANIFEST.json).\n'+
'- [Independent 498 source decision on frozen 496](final-skill-cold-498/REVIEW.md): install, primary, sole standing and removal of all nine entries Yes; 44 complete candidate files read, zero partial and 24 unread. [Original first response](final-skill-cold-498/FIRST-RESPONSE.md).\n'+
'- [Independent 491 source decision on frozen 489](skill-cold-491/REVIEW.md): installation, primary use, sole standing and removal of all nine overlapping entries Yes, with maintained dependencies retained. [Original first response](skill-cold-491/FIRST-RESPONSE.md).\n\n'+
'## Recent sealed reviews and executed routes\n\n'+latestHistory+'\n\n';
register=once(register,'# v0.8 review and iteration record\n\n','# v0.8 review and iteration record\n\n'+registerTop);
register=once(register,'## Current shipping Skill and completed reviews — 456','## Earlier shipping Skill 453 and completed reviews — 456');
updates.set('docs/reviews/v08/README.md',register);

const htmlLinks=[];
const link=(href,label)=>{htmlLinks.push(href);return '<a href="'+esc(href)+'">'+esc(label)+'</a>';};
const productHtml=current.map(item=>{
 const publication=item.currentPublication;
 return '<h3>'+esc(item.title+' · '+publication.release)+'</h3><p>'+link('../cases/'+publication.study.slug+'/','Open the current case study')+'. '+esc(publication.study.description)+'</p><p>'+esc(publication.review)+' '+link(github(reportFile(publication)),'Read the exact report')+'. '+link(publication.evidence[0].href,'Source and complete work')+'.</p>';
}).join('');
const tableHtml='<div class="table-wrap"><table><thead><tr><th>Exact historical product</th><th>First response</th><th>Completed review</th><th>Decision</th></tr></thead><tbody>'+rows.map(row=>'<tr><td>'+link(github(row.report),row.label)+'</td><td>'+esc(row.first)+'</td><td>'+esc(row.score)+'</td><td>Daily '+esc(row.daily)+'; world-class '+esc(row.world)+'</td></tr>').join('')+'</tbody></table></div>';
const skillHtml='<h3>Shipping Skill 496</h3><p>'+link(github(source496+'/REPORT.md'),'The exact 68-file package')+' contains 799,148 bytes. One capture helper changes over 494 and 67 files remain identical. '+link(github('evidence/v08/skill-replay-496/ACTUAL-REPLAY.json'),'The actual offline replay')+' retains viewport and source scroll, reduces geometry differences from 11 to 0 and verifies offline at the unchanged 0.001 CSS px criterion.</p><p>'+link(github(review491+'/REVIEW.md'),'Independent 491 assessed frozen 489')+' and chose installation, primary use, sole standing and removal of all nine overlapping entries, with official dependencies retained. '+link(github(review491+'/FIRST-RESPONSE.md'),'The initial sole-entry No remains sealed')+'; '+link(github('evidence/v08/skill-cold-491/READ-SCOPE.json'),'the exact source and official reading scope is public')+'.</p><p>'+link(github(source494+'/REPORT.md'),'The original viewport repair belongs to 494')+'; '+link(github(source489+'/REPORT.md'),'the Stitch field correction belongs to 489')+'; '+link(github(review482+'/SKILL.md'),'482 chose sole standing for 486')+'; '+link(github('docs/reviews/v08/atlas-cold-483/SKILL.md'),'483 retained Stitch for the original 486 finding')+'. '+link(github(specialty477),'Specialty tasks belong to 476')+'; '+link(github(launcher481),'the official launcher operation belongs to 481')+'; '+link(github(source486+'/REPORT.md'),'backdrop and motion observation belongs to 486')+'.</p>';
const currentSourceReviewHtml='<h3>Independent source review of 496</h3><p>'+link(github('docs/reviews/v08/final-skill-cold-498/REVIEW.md'),'Reviewer 498 chooses install, primary and sole standing')+' and removal of all nine overlapping instruction groups, retaining maintained official dependencies. Its '+link(github('evidence/v08/final-skill-cold-498/READ-SCOPE.json'),'complete reading scope')+' is 44 of 68 files, including all 35 references and eight implementations; no partial files and 24 unread files. The reviewer executed zero runtime actions or helper commands. '+link(github('docs/reviews/v08/final-skill-cold-498/FIRST-RESPONSE.md'),'The original sole/remove-nine No remains unchanged')+'.</p>';
let evidence=originals.get('docs/evidence/index.html');
assert.ok(!evidence.includes('id="selected-source-496"'));
const section='<section id="selected-source-496"><h2>Current products and shipping Skill.</h2>'+productHtml+skillHtml+currentSourceReviewHtml+tableHtml+'</section>';
evidence=once(evidence,'<section id="reviewed-work-471">',section+'<section id="reviewed-work-471">');
evidence=once(evidence,'<h2>Recent completed reviews.</h2>','<h2>Earlier completed reviews: 464–471.</h2>');
evidence=once(evidence,'<h2>Current package and completed work.</h2>','<h2>Earlier Skill 453 and completed work.</h2>');
evidence=once(evidence,'<h2>Latest sealed reviews.</h2>','<h2>Earlier sealed reviews: 439–452.</h2>');
evidence=once(evidence,'<h2>Current work and matched results.</h2>','<h2>Earlier release 434 and matched results.</h2>');
evidence=once(evidence,'Shipping Skill 453: complete package','Earlier Skill 453: complete package');
const schemaMatch=evidence.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
assert.ok(schemaMatch);
const schema=JSON.parse(schemaMatch[1]);
const absoluteLinks=htmlLinks.filter(href=>href.startsWith('https://'));
schema.citation=[...new Set([...(schema.citation||[]),...absoluteLinks])];
evidence=once(evidence,schemaMatch[0],'<script type="application/ld+json">'+JSON.stringify(schema).replaceAll('<','\\u003c')+'</script>');
for(const href of absoluteLinks)assert.ok(evidence.includes('href="'+esc(href)+'"'));
updates.set('docs/evidence/index.html',evidence);

let release=originals.get(r+'/README.md');
const firstBreak=release.indexOf('\n\n');assert.ok(firstBreak>0);
release=release.slice(0,firstBreak+2)+'## Selected final sources\n\n'+currentMd+'\n\n'+
'Shipping [Skill 496](../../skill-replay-496/REPORT.md) has 68 files and 799,148 bytes. One capture helper preserves exact source geometry and actual offline replay, retaining 67 files unchanged from 494. [Independent review 491](../../skill-cold-491/REVIEW.md) assessed frozen 489, preserving its original first response. Actual learning remains on 468, specialty tasks on 476, the official launcher on 481, mechanism replay on 486, Stitch contracts on 489 and the original viewport repair on 494.\n\n'+
'The [shipping 496 project check](../../../../../evidence/v08/skill-replay-496/PROJECT-CHECK.json) exited 0. Its first log retains existing archived-snapshot link warnings. The earlier [494 check](../../../../../evidence/v08/skill-capture-frame-494/PROJECT-CHECK.json), [489 check](../../../../../evidence/v08/release-checks/current-refinements-456/56-shipping489-project-check.json) and [486 check](../../../../../evidence/v08/release-checks/current-refinements-456/50-shipping486-project-check.json) remain historical. Selected current pages, new views, scoped diff and public publication checks use their separately recorded release receipts.\n\n'+
'## Earlier preparation checkpoints\n\n'+release.slice(firstBreak+2);
updates.set(r+'/README.md',release);
const backup='.artifacts/current-refinements-456/pre-final-public-text52';
fs.mkdirSync(backup);
for(const file of files){
 const destination=path.join(backup,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.copyFileSync(file,destination);
}
for(const [file,value]of updates)fs.writeFileSync(file,value);
const scope=JSON.parse(originals.get(r+'/INTEGRATION-SCOPE.json'));
scope.groups=scope.groups.filter(group=>group.name!=='selected-public-text52');
scope.groups.push({name:'selected-public-text52',files:[...updates.keys()]});
const releasePolicy=JSON.parse(fs.readFileSync(r+'/PUBLIC-RELEASE456-FILES.json','utf8'));
const allowedOwn=new Set(releasePolicy.files);
const owned=releasePolicy.files.filter(file=>fs.existsSync(file));
owned.push(receipt);
scope.groups=scope.groups.filter(group=>group.name!=='release456-owned');
scope.groups.push({name:'release456-owned',files:[...new Set(owned)].sort()});
const excludedNativePaths=new Set(releasePolicy.excludedNativeArchives);
scope.groups=scope.groups.map(group=>({...group,files:group.files.filter(file=>!excludedNativePaths.has(file)&&(!(file.startsWith(r+'/')||file.startsWith(e+'/'))||allowedOwn.has(file)))}));
scope.files=[...new Set(scope.groups.flatMap(group=>group.files))].sort();scope.count=scope.files.length;
fs.writeFileSync(r+'/INTEGRATION-SCOPE.json',JSON.stringify(scope,null,2)+'\n');
const result={
 observedAt:new Date().toISOString(),selectedProducts:current.map(item=>({id:item.id,release:item.currentPublication.release,review:item.currentPublication.report})),
 skillCandidate:496,files:68,bytes:799148,priorSourceReview:{candidate:489,reviewer:491},currentSourceReview:{candidate:496,reviewer:498},
 changed:[...updates.keys()],newVisibleAndStructuredCitations:[...new Set(absoluteLinks)],
 historicalSource453468476481AttributionPreserved:true,earlierReviewTextPreserved:true,
 currentProductScoresDerivedFromExactSelectedPublication:true,scopeFiles:scope.count,
 gitStaged:false,gitCommitted:false,gitPushed:false,passed:true
};
fs.writeFileSync(receipt,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(result));
