const run=require('./runner.cjs');
const fs=require('node:fs');
const {strict:assert}=require('node:assert');
const sample=JSON.parse(fs.readFileSync('site/sample.json'));
run(async({width,p,press,phone,errors})=>{
  const results=[];
  const put=async stickers=>{
    const project={version:1,name:'Proof',pages:[{name:'Sheet',id:'one',stickers}]};
    await p.locator('#file').setInputFiles({name:'proof.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(project))});
    await p.waitForTimeout(65);
  };
  const label=()=>p.locator('#status').innerText();
  const safe=async name=>{
    assert.equal(await label(),'Ready to print');
    assert.deepEqual(await p.evaluate(()=>[innerWidth,innerHeight,document.documentElement.scrollWidth]),[width,width===1440?900:width===320?480:640,width]);
    results.push(name);
  };
  const base={...sample.pages[0].stickers[0],x:50,y:50,width:40,height:10,rotation:37};
  const radians=37*Math.PI/180;
  const neighbor=distance=>({...base,id:'duplicate',x:base.x+distance*Math.cos(radians),y:base.y+distance*Math.sin(radians)});
  await put([base,neighbor(40)]);await safe('rotated edge contact');
  await put([base,neighbor(40.01)]);await safe('rotated positive gap');
  await put([base,neighbor(39.99)]);assert.match(await label(),/2 flagged/);results.push('rotated 0.01 mm overlap');
  await press('#warning button.message');assert.equal(await p.locator('#number').textContent(),'#2');
  await press('#warning .move');await safe('repair identical-wording, date and colour pair');
  await press('#undo');assert.match(await label(),/2 flagged/);
  const exact={...base,x:5+20*Math.cos(radians)+5*Math.sin(radians)-20};
  await put([exact]);await safe('rotated 5 mm boundary');
  await put([{...exact,x:exact.x-.01}]);assert.match(await label(),/1 flagged/);
  await press('#warning .move');await safe('boundary violation by 0.01 mm and repair');
  await put([{...base,width:205,height:289,rotation:0}]);await press('#warning .move');
  assert.match(await p.locator('#toast').innerText(),/No room/);
  assert.equal(await p.locator('input[name=width]').inputValue(),'205');
  results.push('no room leaves size unchanged');
  await put([{...base,x:0,y:5,rotation:0,width:200,height:287}]);
  await press('#warning .move');await safe('exact full safe area');
  assert.equal(await p.locator('input[name=x]').inputValue(),'5');
  const small={...base,x:1,y:1,width:1,height:1,rotation:0};
  await put(Array.from({length:14},(_,i)=>({...small,id:'tiny #'+i})));
  assert.match(await label(),/14 flagged/);
  assert.equal(await p.locator('#warning button.message').count(),13);
  await press('#status');assert.equal(await p.locator('#number').textContent(),'#2');
  await press('#warning .move');assert.match(await label(),/13 flagged/);
  assert.equal(await p.locator('#number').textContent(),'#2');
  await press('#save');
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('paperform:'+location.pathname)));
  assert.equal(saved.sticker,'tiny #1');
  assert.ok(saved.project.pages[0].stickers.filter((s,i)=>i!==1).every(s=>s.x===1 && s.y===1));
  results.push('14 coincident stickers, 13 distinct links, move changes only selected');
  if(!phone) {
    await p.reload();await p.waitForSelector('#paper [data-id]');
    await p.focus('#save');
    const start=Number(await p.locator('input[name=x]').inputValue());
    for(let i=0;i<81;i++)await p.keyboard.press('ArrowRight');
    for(let i=0;i<80;i++)await p.keyboard.press('Control+z');
    assert.ok(await p.locator('#undo').isDisabled());
    assert.equal(Number(await p.locator('input[name=x]').inputValue()),start+1);
    results.push('80 undo limit after 81 keyboard nudges');
  }
  assert.deepEqual(errors,[]);
  fs.writeFileSync('output/precision-'+width+'.json',JSON.stringify(results,null,2));
  console.log(width,results.length,'precision checks passed');
})
