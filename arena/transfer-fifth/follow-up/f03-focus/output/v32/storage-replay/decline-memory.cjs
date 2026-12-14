const {session,sleep,save,actions,D,path,fs}=require('./helpers.cjs'),assert=require('node:assert/strict');
session(async({fresh,tab})=>{const records=[];
async function trial(i,remember,seed=false){const b=await fresh(),t=await actions(await tab(b,i,'memory-'+i+'-'+Number(remember)+(seed?'-existing':''))),{p,press,keys,k,out,c}=t;try{
 const choose=async(mode,keep)=>{await press('select#se-storage-pref');await keys('Home',...Array(mode).fill('ArrowDown'),'Enter');if(await p.locator('#se-remember').isChecked()!==keep)await press('#se-remember');const text=await p.locator('#se-remember-text').textContent();await press('#storage_ok');await sleep(1300);return text};
 const create=async name=>{if(await p.locator('#palette-dock').isHidden())await press('#palette-toggle');await press('#palette-new');await press('#palette-name');await p.keyboard.insertText(name);const field=p.locator('input[aria-label="Hex color 1"]');await press('input[aria-label="Hex color 1"]');await k('Home','Shift+End');await p.keyboard.insertText('#A7245E');await press('#palette-save');assert.equal(await p.locator('#palette-list').inputValue(),name)};
 const read=()=>p.evaluate(()=>localStorage.getItem('svgedit-default-palettes'));
 let original=null;
 if(seed){await choose(1,true);await create('Earlier palette');original=await read();assert(original);await p.goto(t.base+'?storagePrompt=true',{waitUntil:'domcontentloaded'});await sleep(1300)}
 const label=await choose(2,remember);assert.equal(label,'No prompt in this link');const before=await read();assert.equal(before,original);
 const name='Session palette '+i;await create(name);const saved=await read();assert.equal(saved,before);
 const waiting=p.waitForEvent('download');await press('#palette-export');const dl=await waiting,file=out+'/palette.json';await dl.saveAs(file);const exported=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(exported.name,name);assert.deepEqual(exported.colors,['#A7245E']);
 await press('#tool_undo');assert.equal(await p.locator('#palette-list').inputValue(),seed?'Earlier palette':'Standard');assert.equal(await read(),before);await press('#tool_redo');assert.equal(await p.locator('#palette-list').inputValue(),name);assert.equal(await read(),before);await t.snap('exported-redone');
 await p.reload({waitUntil:'domcontentloaded'});await sleep(1300);if(await p.locator('select#se-storage-pref').isVisible())await choose(2,remember);await press('#palette-toggle');assert.equal(await p.locator('#palette-list').inputValue(),seed?'Earlier palette':'Standard');assert.equal(await read(),before);
 const row={i,remember,seed,label,savedBefore:before,savedAfter:await read(),exported,undo:true,redo:true,reloadDroppedSessionPalette:true};records.push(row);save(out+'/readback.json',row);await t.snap('reopened');console.log(JSON.stringify({i,remember,seed,pass:true}));
 }finally{await b.close()}}
 for(const remember of [false,true])await Promise.all([0,1,2].map(i=>trial(i,remember)));await trial(2,false,true);save(D+'/memory-summary.json',records)
});
