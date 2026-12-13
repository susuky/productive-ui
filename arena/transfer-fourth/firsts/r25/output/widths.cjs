const run=require('./browser.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const sample=JSON.parse(fs.readFileSync('input/samples/evening.json','utf8'));
const key='checkin-desk/v1';
run(async(browser,url)=>{
  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,locale:'zh-TW'});
  phone.setDefaultTimeout(4000);
  await phone.goto(url);
  await phone.tap('#sample');
  await phone.waitForSelector('.guest');
  await phone.fill('#query','Jordan');
  assert.match(await phone.textContent('#moreMatches'),/其他場次有 1 位/);
  assert.equal(await phone.locator('.guest').count(),1);
  await phone.screenshot({path:'output/other-session.png'});
  await phone.tap('#broaden');
  assert.equal(await phone.inputValue('#query'),'Jordan');
  assert.equal(await phone.locator('.guest').count(),2);
  assert.equal(await phone.inputValue('#session'),'all');
  await phone.tap('#clearQuery');
  await phone.fill('#query','C111');
  await phone.selectOption('#status','done');
  await phone.tap('#broaden');
  assert.equal(await phone.inputValue('#status'),'all');
  assert.equal(await phone.inputValue('#query'),'C111');
  assert.equal(await phone.locator('.guest').count(),1);
  console.log('PASS Search expansion keeps the query and reveals matches hidden by session or status.');
  await phone.tap('.open');
  await phone.tap('#notes');
  await phone.setViewportSize({width:390,height:385});
  await phone.fill('#notes','鍵盤輸入\n修改成功');
  await phone.tap('#checked');
  const rect=await phone.locator('#save').boundingBox();
  assert(rect.y+rect.height<=385);
  await phone.tap('#save');
  await phone.setViewportSize({width:390,height:844});
  await phone.reload();
  const current=await phone.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  assert.equal(current.attendees[10].notes,'鍵盤輸入\n修改成功');
  assert.equal(current.attendees[10].checkedIn,true);
  console.log('PASS Save is on-screen at 390 × 385 after focusing the note. Mobile touch saves both and survives reload.');
  const extreme=structuredClone(sample);
  extreme.event='海岸開放日暨河岸設計成果展與公民交流會';
  extreme.attendees[7].name='Alexandra-Louise Montgomery II';
  extreme.attendees[7].organization='國際設計與公共利益研究中心 / CooperativeWorkshopsForClimateInitiative';
  extreme.attendees[7].ticket='ABC-2026-C100812';
  extreme.attendees[7].notes='第一行請依序領取資料與貴賓名牌，入場後由工作人員協助安排座位。\n第二行\n第三行';
  extreme.selectedId='p008';
  await phone.evaluate(({key,extreme})=>localStorage.setItem(key,JSON.stringify(extreme)),{key,extreme});
  await phone.reload();
  for (const width of [320,360,390,430,640,760,850,900,1132,1440]) {
    await phone.setViewportSize({width,height:760});
    await phone.waitForTimeout(85);
    const m=await phone.evaluate(()=>({
      client:document.documentElement.clientWidth,
      scroll:document.documentElement.scrollWidth,
      roster:document.querySelector('#results').clientWidth,
      inner:document.querySelector('#results').scrollWidth,
      cta:document.querySelector('.quick').getBoundingClientRect().right,
      height:document.querySelector('.quick').getBoundingClientRect().height
    }));
    console.log(width,m);
    if([320,390,1132].includes(width))await phone.screenshot({path:'output/long-'+width+'.png'});
    assert(m.scroll<=m.client && m.inner<=m.roster && m.cta<=m.client && m.height>=44);
  }
  console.log('PASS Long content fits the list without horizontal scrolling, check-in target at least 44 px across 10 widths.');
  await phone.close();
}).catch(e=>{console.error(e);process.exitCode=1});
