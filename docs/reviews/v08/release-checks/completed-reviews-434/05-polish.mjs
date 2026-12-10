export async function polishStudies(){
 const generator=path.join(root,'scripts/render-product-studies.mjs');
 let source=fs.readFileSync(generator,'utf8');
 const desktop="const comparison = '../?case=' + product.id + '&amp;view=' + desktop.id + '&amp;mode=compare';";
 source=source.replace(desktop,desktop+"\n    const phoneComparison = '../?case=' + product.id + '&amp;view=' + phone.id + '&amp;mode=compare';");
 source=source.replace('<a class="study-action" href="','<a class="study-action study-desktop" href="');
 source=source.replace("'</a></header>\\n' +","'</a></header>\\n' +");
 const original="'<a class=\"study-action study-desktop\" href=\"' + comparison + '\">Compare before and after <span aria-hidden=\"true\">↗</span></a></header>\\n' +";
 const replacement="'<a class=\"study-action study-desktop\" href=\"' + comparison + '\">Compare before and after <span aria-hidden=\"true\">↗</span></a>' +\n      '<a class=\"study-action study-phone\" href=\"' + phoneComparison + '\">Compare before and after <span aria-hidden=\"true\">↗</span></a></header>\\n' +";
 if(!source.includes(original))throw new Error('Study action source changed');
 source=source.replace(original,replacement);fs.writeFileSync(generator,source);
 const css=path.join(root,'docs/cases/studies.css');
 fs.appendFileSync(css,'\n.study-phone{display:none}\n@media(max-width:600px){.study-desktop{display:none}.study-phone{display:inline-flex}}\n@media(max-width:360px){.product-study .site-header nav a:last-child{display:none}}\n');
 const input=path.join(R,'PUBLICATIONS.json'),pubs=JSON.parse(fs.readFileSync(input,'utf8'));
 pubs.atlas.study.description='Record the next set. Find a past session. Productive UI gives Training Atlas more working space while preserving complete records, media and drafts.';
 pubs.kanso.study.description='A clearer note list and more room to write. Productive UI keeps Kanso’s complete notes, versions, attachments and unfinished work together.';
 pubs.atlas.evidence=pubs.atlas.evidence.map(item=>item.label==='Run the complete candidate'?{label:'Rebuild and run the complete source',href:'https://github.com/susuky/productive-ui/blob/main/docs/reviews/v08/actual-refinement-428/PORTABLE.md'}:item);
 fs.writeFileSync(input,JSON.stringify(pubs,null,2)+'\n');
 const data=path.join(root,'docs/cases/product-data.js'),cases=JSON.parse(fs.readFileSync(data,'utf8').replace(/^export const cases = /,'').replace(/;\s*$/,''));
 for(const p of cases)if(pubs[p.id]){p.currentPublication.study=pubs[p.id].study;p.currentPublication.evidence=pubs[p.id].evidence;}
 fs.writeFileSync(data,'export const cases = '+JSON.stringify(cases,null,2)+';\n');
 const check=cp.spawnSync('node',['--check','scripts/render-product-studies.mjs'],{cwd:root,encoding:'utf8'});
 if(check.status)throw new Error(check.stderr);
 const render=await run('10-render-polished-studies','node',['scripts/render-product-studies.mjs']);
 save('10-study-corrections.json',{observedIssue:'At320px the GitHub arrow wrapped in the existing header; the phone comparison action selected the desktop view.',changes:['Keep the320px header on one line, preserving GitHub source links in the article.','Show one comparison action selecting the actual viewport-specific pair.','Tighten the introductory copy.'],syntax:check.status,render});
 return render;
}
