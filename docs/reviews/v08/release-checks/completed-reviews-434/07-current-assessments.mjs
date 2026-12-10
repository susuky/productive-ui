export async function integrateAssessments(){
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
 const replace=(p,oldText,newText)=>{const s=read(p);if(!s.includes(oldText))throw new Error('Missing current text: '+p);write(p,s.replace(oldText,newText));};
 const source='docs/reviews/v08/atlas-cold-430/SOURCE.md';
 const sourceUrl='https://github.com/susuky/productive-ui/blob/main/'+source;
 const verdict=JSON.parse(read('docs/reviews/v08/atlas-cold-430/source-score.json'));
 if(verdict.weightedScore!==8.82||!verdict.retainOnly429AsStandingDesignSkill||verdict.alternatives.length!==9)throw new Error('Unexpected source verdict');
 replace('README.md','The earlier [fixed 60-file Skill 416]',
  'The [independent 430 source assessment]('+source+') gives exact 429 **8.8/10**: install Yes, primary Yes, and **sole standing design Skill Yes for ordinary daily-use products**, replacing all nine named standing packages. Maintained upstream tools and references remain callable through its routes. The reviewer supports ordinary non-designers and autonomous further improvement; its separately sealed Atlas product score remains 8.87/10, world-class No.\n\nThe earlier [fixed 60-file Skill 416]');
 replace('README.zh-TW.md','較早的固定 [Skill 416 完整套件]',
  '[430 獨立來源審查]('+source+')給 exact 429 **8.8/10**：安裝 Yes、主力 Yes，並願意在日常產品設計範圍內**移除另外九套常駐 Skill，只保留 Productive UI**。需要時經既有路徑使用上游工具與資料。Reviewer 支持普通使用者從需求開始，以及自主繼續改善；其先行封存的 Atlas 產品判斷維持 8.87/10、世界級 No。\n\n較早的固定 [Skill 416 完整套件]');
 replace('docs/llms.txt','## Ordinary-brief output and independent judgments\n',
  '## Ordinary-brief output and independent judgments\n\n- [Exact 429 source assessment]('+sourceUrl+'): 8.8/10 (8.82 weighted); install Yes, primary Yes, sole standing design Skill Yes for ordinary non-designer creation and improvement of daily-use products. All nine alternative standing Skills would be uninstalled; maintained upstream tools and references remain callable. Ordinary non-designer support and autonomous further improvement Yes. The independently operated Atlas product remains 8.87/10, world-class No.\n');
 replace('docs/llms.txt','- [Nine official-source comparisons](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/cue-cold-418/SKILL-ADOPTION-SOURCES.md)',
  '- [Current nine official-source comparisons](https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/atlas-cold-430/SOURCE-READS.md)');
 replace('docs/llms.txt','primary Yes;sole replacement','primary Yes; sole replacement');
 let html=read('docs/evidence/index.html');
 const needle='with original findings and corrections retained.</p></section>';
 if(!html.includes(needle))throw new Error('Evidence current section not located');
 html=html.replace(needle,'with original findings and corrections retained.</p><p>The <a href="../reviews/v08/atlas-cold-430/SOURCE.md">independent 430 source assessment</a> gives exact 429 <strong>8.8/10</strong>: install Yes, primary Yes, and <strong>sole standing design Skill Yes for ordinary daily-use products</strong>. The reviewer would uninstall all nine named standing packages and retain callable upstream tools and references. It supports ordinary non-designers and autonomous further improvement. Its sealed Atlas product score above remains unchanged.</p></section>');
 html=html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/,(all,start,text,end)=>{const data=JSON.parse(text);if(!data.citation.includes(sourceUrl))data.citation.push(sourceUrl);return start+JSON.stringify(data)+end;});
 html=html.replace('<section><h2>The current Skill.</h2><p>The <a href="../reviews/v08/top-layer-measurement-390/REVIEWER-START.md">current complete 60-file package</a>','<section><h2>Earlier Skill 390 and its source reviews.</h2><p>The <a href="../reviews/v08/top-layer-measurement-390/REVIEWER-START.md">complete 60-file package 390</a>');
 html=html.replace('<section><h2>Latest complete work.</h2>','<section><h2>Earlier complete work: 384 and its contemporaries.</h2>');
 write('docs/evidence/index.html',html);
 const register=read('docs/reviews/v08/README.md');
 const end=register.indexOf('## Earlier completed work — 425');
 if(end<0)throw new Error('Register boundary absent');
 write('docs/reviews/v08/README.md','# v0.8 review and iteration record\n\n## Current completed work — 434\n\n'
  +'- [Training Atlas 428](actual-refinement-428/REPORT.md): matched desktop/phone work, four complete exercise cards, full-width search and complete 383-record continuation. [Independent 430](atlas-cold-430/PRODUCT.md): 8.87/10, daily Yes, first-sight exceptional No, world-class No.\n'
  +'- [Kanso 427](actual-refinement-427/RESULT.md): daily note-list/read/edit/save/return improvements, complete source/build and independent full native workspaces. [Independent 431](kanso-cold-431/PRODUCT.md): 89.7/100, daily Yes, first-sight exceptional No, world-class Not yet.\n'
  +'- [Cue 423](actual-refinement-423/AUTHOR-REPORT.md): full show titles, retained list position and complete native continuation.\n'
  +'- [Kanso 419 / independent 426](kanso-novice-cold-426/PRODUCT.md): 8.4/10, daily Yes, first-sight exceptional No, world-class No; the exact ordinary-brief 416 output.\n'
  +'- [Frozen Skill 429](skill-refinement-429/PUBLIC-PACKAGE.md): 60 files / 705,228 bytes, 99-line main; maintained source tools were executed and original findings retained. [Independent source 430](atlas-cold-430/SOURCE.md): 8.8/10; install, primary and sole standing design Skill Yes within the ordinary daily-product remit, with callable upstream tools and references.\n'
  +'- [Publication 434](release-checks/completed-reviews-434/README.md): readable product stories, current comparisons, source citations and actual publication observations.\n\n'
  +register.slice(end));
 const packagePath='docs/reviews/v08/skill-refinement-429/PUBLIC-PACKAGE.md';
 write(packagePath,read(packagePath)+'\n## Independent source assessment\n\n[Review 430](../atlas-cold-430/SOURCE.md) assessed this exact package after sealing its product judgment. It assigns **8.8/10** (8.82 weighted), install Yes, primary Yes, and **sole standing design Skill Yes for ordinary daily-use products**. It would uninstall all nine named standing alternatives while retaining maintained tools and references through the available routes. Ordinary non-designer support and autonomous further improvement are Yes. The reviewed Atlas 428 product remains **8.87/10, world-class No**. [Criteria](../atlas-cold-430/SOURCE-CRITERIA.md) · [Current official sources](../atlas-cold-430/SOURCE-READS.md) · [Complete numeric result](../atlas-cold-430/source-score.json).\n');
 const resultFile=path.join(A,'case-viewer-review/results.json');
 fs.copyFileSync(resultFile,path.join(E,'17-complete-case-viewer-results.json'));
 const modified=['README.md','README.zh-TW.md','docs/llms.txt','docs/evidence/index.html','docs/reviews/v08/README.md',packagePath];
 save('17-source-assessment-integration.json',{observedAt:new Date().toISOString(),source,weightedScore:verdict.weightedScore,scope:verdict.scope,productVerdict:verdict.productVerdict,modified,viewerReport:'17-complete-case-viewer-results.json'});
 const previous=JSON.parse(fs.readFileSync(path.join(R,'CONTENT.json'),'utf8'));
 const current=Object.fromEntries(modified.map(p=>[p,read(p)]));
 fs.writeFileSync(path.join(R,'CONTENT.json'),JSON.stringify({state:'Actual source after sealed assessments integration',capturedAt:new Date().toISOString(),files:current},null,2)+'\n');
 return {modified,sourceScore:verdict.weightedScore,viewerReportBytes:fs.statSync(resultFile).size,previousContentKeys:Object.keys(previous)};
}
