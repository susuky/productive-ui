export default async function(s){
 const mods=await s.fs.realpath(s.path.join(s.source,'node_modules'));
 const rg=s.spawnSync('rg',['-n','insertOrUpdateBlockForSlashMenu',s.path.join(mods,'@blocknote/core/src')],{encoding:'utf8',maxBuffer:1024*1024});
 await s.fs.writeFile(s.path.join(s.evidence,'06-upstream-insertion-locations.txt'),rg.stdout||rg.stderr||'');
 s.out({locations:rg.stdout});
 const css=await s.fs.readFile(s.path.join(s.source,'src/visual-direction-444.css'),'utf8');
 if(!css.includes('.mobile-block-trigger { display:none; }'))throw Error('Expected authored rule');
 await s.fs.writeFile(s.path.join(s.source,'src/visual-direction-444.css'),css.replace('.mobile-block-trigger { display:none; }','.block-formatting > .mobile-block-trigger { display:none; }'));
 const p=s.candidatePage;
 await p.setViewportSize({width:320,height:568});await p.getByRole('textbox',{name:'筆記內容',exact:true}).click();await p.keyboard.press('Control+End');
 await s.shot('06-first-native-mobile',p);
 const controls=await p.locator('.block-formatting button,.block-formatting select').evaluateAll(es=>es.filter(e=>e.getClientRects().length).map(e=>({name:e.getAttribute('aria-label'),text:e.innerText,x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})));
 await p.locator('.mobile-block-trigger').click();await s.shot('06-first-native-block-menu',p);
 const menu=await p.getByRole('menu').allTextContents();await s.record('06-native-controls.json',{controls,menu});return{controls,menu};
}