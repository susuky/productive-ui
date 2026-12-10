export default async function(s){
 const p=s.candidatePage;s.page=p;
 const block=JSON.parse(await s.fs.readFile(s.path.join(s.evidence,'22-mobile-native-block-actions.json'),'utf8'));
 const reload=JSON.parse(await s.fs.readFile(s.path.join(s.evidence,'22-block-actions-reloaded.json'),'utf8'));
 await p.getByRole('button',{name:'移至…',exact:true}).click();await s.shot('23-native-move-destination',p);
 return{blockActions:{up:block.upPassed,down:block.downPassed,delete:block.deletePassed,undo:block.undoPassed,redo:block.redoPassed,reload:reload.passed},dialog:await p.getByRole('dialog').allTextContents(),controls:await p.getByRole('dialog').locator('button,input,select').evaluateAll(es=>es.map(e=>({tag:e.tagName,name:e.getAttribute('aria-label'),text:e.innerText,value:e.value}))),currentModules:await s.fs.readdir(s.docs),referenceModules:(await s.fs.readdir(s.path.join(s.root,'docs/reviews/v08/ordinary-refinement-443'))).filter(n=>/native|audit|export|import|pair|final|freeze/.test(n))};
}