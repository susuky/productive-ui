const {run,inputFile,fs,assert,D,path}=require('./browser.cjs');
run(async({page,base,press,snap,upload,download,w})=>{
const get=v=>page.locator(v).inputValue(),note=JSON.parse(fs.readFileSync(inputFile)).note,geom=()=>page.locator('#board polygon').evaluateAll(els=>els.map(el=>el.getAttribute('points')));
await page.goto(base+'apps/area-studio/');
await snap('area-start',true);
await press('#files');await upload('#restore',inputFile);
await snap('sample',true);
const origin=await geom();
const right='[aria-label="Move right"]';
if(w===1440){await page.locator('#board').focus();for(let i=0;i<8;i++)await page.keyboard.press('ArrowRight')}
else { for(let i=0;i<8;i++) await press(right); }
const before=await snap('filled',true),rect=await geom();
console.log(w,'assembled',origin,rect,before.text);
assert.equal(await get('#guess'),'');assert.match(before.text,/It fits/);
assert.doesNotMatch(before.text,/(?:\b35\b|×|=)/);
for (const [n,key] of [['42','Too large'],['32','Too small']]){
 await page.locator('#guess').fill(n);await press('#answer button');
 const s=await snap('answer-'+n,true);
 console.log(w,n,await page.locator('#reply').innerText());
 assert.match(s.text,new RegExp(key)); assert.doesNotMatch(s.text,/(?:\b35\b|×|=)/);
}
await press('#files');const saved=await download('#transfer','student.json');
const exported=JSON.parse(fs.readFileSync(saved));
assert.equal(exported.guess,'32');assert.equal(exported.note,note);
await page.reload(); await snap('reloaded',true);assert.deepEqual(await geom(),rect);assert.equal(await get('#guess'),'32');
await press('#undo');await snap('step-back',true);assert.notDeepEqual(await geom(),rect);assert.equal(await get('#guess'),'32');assert.equal(await get('#note'),note);
await press('#files');await upload('#restore',saved);await snap('file-reopen',true);
assert.deepEqual(await geom(),rect);assert.equal(await get('#guess'),'32');assert.equal(await get('#note'),note);
await press('#undo');await snap('file-undo',true);assert.equal(await get('#guess'),'32');assert.notDeepEqual(await geom(),rect);
for(let i=0;i<exported.actions.at(-1).dx;i++)await press(right);assert.deepEqual(await geom(),rect);
await page.locator('#guess').fill('35');await press('#answer button');await snap('correct',true);
const feedback=await page.locator('#reply').innerText();console.log(w,feedback);assert.match(feedback,/7 × 5 = 35/);
await page.locator('#guess').fill('');const reset=await snap('changed-answer',true);assert.doesNotMatch(reset.text,/35|×|=/);
console.log(w,'Area pass');
});
