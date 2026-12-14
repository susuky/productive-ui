require('./rig.cjs')(async({screen,assert,serve,fs})=>{
  serve('input/product');
  const p=await screen();
  await p.shot('original');
  await p.key('Tab');await p.key('Tab');console.log(await p.focused());await p.key('Enter');
  console.log(await p.focused());await p.key('Enter');await p.type('Jamie');await p.key('Tab');await p.key('Tab');console.log(await p.focused());await p.key('Enter');
  await p.key('Tab');console.log(await p.focused());await p.key('Enter');await p.type('T-003');await p.key('Tab');console.log(await p.focused());await p.key('Enter');
  for(let i=0;i<14;i++){if((await p.focused())[1]==='note')break;await p.key('Tab')}
  await p.type('For Peña\n取件');await p.key('Tab');await p.key('Tab');console.log(await p.focused());await p.key('Enter');
  console.log((await p.data())?.loans[0]);await p.getByRole('button',{name:/Return Cordless drill.*003/}).click();
  console.log((await p.data()).loans[0],await p.focused());await p.key('Enter');
  const data=await p.data();assert.equal(data.loans[0].items[0].returnedOn,null);
  fs.writeFileSync('output/legacy.json',JSON.stringify(data));
  await p.locator('#search').fill('M-007');console.log(await p.locator('tbody').innerText());
  const m=await screen(320);await m.locator('#newLoan').tap();await m.shot('original-new');await m.locator('#asset').tap();await m.shot('original-picker');
}).catch(e=>{console.error(e);process.exitCode=1})
