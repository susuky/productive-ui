const run=require('./check.cjs');
const test=process.argv[2]||"settings";
run(async({width,height,page,act,button,box,shot,committed,mobile,assert,paste})=>{
 const fmt=page.getByRole('group',{name:'Export format'});
 const text=fmt.getByText('text',{exact:true});
 const svg=button('svg-preview').locator('svg');
 const rows=svg.locator('text');
 const sample='┌───┬──────┐\n│ A │  B   │\n│ 字│     α │\n│   │&#<x> │\n├───┴──────┤\n│🚲  ┼    │\n└──────────┘';
 await paste(sample);
 await act(button('export-button'));
 await act(button('svg-button'));
 console.log(width,'selection & placement',await svg.evaluate(el=>{
  const selection=getSelection();const range=document.createRange();
  range.selectNodeContents(el.querySelector('g'));selection.removeAllRanges();selection.addRange(range);
  const data=[...el.querySelectorAll('text')].map(row=>[row.textContent,row.getNumberOfChars(),row.getStartPositionOfChar(row.getNumberOfChars()-1).x.toFixed(2),row.getStartPositionOfChar(4).x.toFixed(2)]);
  return {selection:selection.toString(),data}
 }));
 const selected=await svg.evaluate(()=>getSelection().toString());
 assert.equal(selected,await committed());
 const offsets=await rows.evaluateAll(list=>list.map(row=>Math.abs(row.getStartPositionOfChar(4).x-52)));
 assert.ok(offsets.every(d=>d<0.1),JSON.stringify(offsets));
 await shot('selection');
 let count=0;
 for(const chars of ['extended','basic']) {
   if(chars==='basic') {
    await act(page.getByRole('button',{name:/character set/}));
    await act(page.getByRole('option',{name:/basic/}));
   }
   for(let wrap=0;wrap<12;wrap++){
    await act(page.getByRole('button',{name:/wrap/}));
    await act(page.getByRole('option').nth(wrap));
    const exported=(await rows.allTextContents()).join('\n');
    const boxes=await page.evaluate(()=>[...document.querySelectorAll('[data-testid="export-dialog"] button, [data-testid="svg-preview"],[data-testid="svg-preview"] svg')].map(e=>{const b=e.getBoundingClientRect();return [e.tagName,b.x,b.y,b.right,b.bottom,e.clientWidth,e.scrollWidth]}));
    assert.ok(boxes.every(([tag,x,y,r,b,c,s])=>x>=-1&&y>=-1&&r<=width+1&&b<=height+1&&s<=c+1),JSON.stringify([chars,wrap,boxes]));
    await act(text);
    assert.equal(exported,await button('export-text').textContent());
    await act(button('svg-button'));
    count++;
   }
 }
 console.log(width,count,'combinations match');
 await page.reload();await page.locator('canvas').waitFor();
 await act(button('export-button'));await act(button('svg-button'));
 const value=(await rows.allTextContents()).join('\n');
 assert.ok(value.includes('; +---+------+' ),value);
 console.log(width,"settings persist");
},test);
