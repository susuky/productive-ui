module.exports=async ({p,session,log,check,origin,touch,width,height,file,shot,fs})=>{
  const hit=async x=>{if(touch){await x.tap();await x.page().waitForTimeout(350)}else await x.click()};
  const button=(page,name)=>page.getByRole('button',{name,exact:typeof name==='string'});
  const launch=async (page,url=origin)=>{await page.goto(url); await page.getByTestId('export-button').waitFor(); await page.waitForTimeout(3300)};
  const title=async(page,value)=>{await page.keyboard.press('Control+a');await page.keyboard.type(value);await page.keyboard.press('Enter')};
  const save=(name,value)=>fs.writeFileSync(file(name+'.txt'),value);
  const cdp=touch?await p.context().newCDPSession(p):null;
  async function drag(x,y,a,b){
    if(!touch){await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(a,b,{steps:8});return p.mouse.up()}
    for(let i=0;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':'touchMove',touchPoints:[{x:x+(a-x)*i/8,y:y+(b-y)*i/8,id:1,radiusX:1,radiusY:1,force:1}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await p.waitForTimeout(1000);
  }
  async function preview(page,name){
    await hit(page.getByTestId('export-button'));
    await hit(button(page,'[preview]'));
    const value=await page.getByTestId('export-text').innerText(); save(name,value);
    return value;
  }
  await launch(p);await shot('start');
  await hit(p.getByTestId('file-button'));await hit(button(p,'[new drawing]'));await title(p,'Desk');
  await hit(p.getByTestId('tool-boxes'));await drag(60,160,250,300);
  await hit(p.getByTestId('tool-text'));
  if(touch)await p.touchscreen.tap(80,210); else await p.mouse.click(80,210);
  await p.keyboard.type('A&B <C>');await p.keyboard.press('Enter');
  await hit(p.getByTestId('tool-arrow'));await drag(100,330,220,380);await shot('drawing');
  if(touch)await hit(p.getByTitle('Undo',{exact:true}));else await p.keyboard.press('Control+z');
  const undo=await preview(p,'undo');await hit(p.getByTestId('export-button'));
  if(touch)await hit(p.getByTitle('Redo',{exact:true}));else await p.keyboard.press('Control+Shift+z');
  const original=await preview(p,'extended');await shot('extended');
  check('box, text and arrow',original.includes('A&B <C>') && original.includes('┌') && original.includes('►'),original.split('\n').length);
  check('undo and redo',undo.includes('A&B <C>') && !undo.includes('►') && original!==undo);
  await hit(p.getByTestId('copy-to-clipboard'));const copy=await p.evaluate(()=>navigator.clipboard.readText());
  save('clipboard',copy);check('clipboard',copy===original);
  await hit(button(p,/extended.*▼/));await hit(button(p,'basic'));
  await hit(button(p,/none.*▼/));await hit(button(p,'# hash'));
  const basic=await p.getByTestId('export-text').innerText(); save('basic',basic);await shot('basic');
  check('wrapped and basic',basic.includes('A&B <C>')&&!basic.includes('┌')&&basic.split('\n').every(l=>l.startsWith('# ')));
  await hit(p.getByTestId('copy-to-clipboard'));check('second clipboard',(await p.evaluate(()=>navigator.clipboard.readText()))===basic);
  await p.reload();await p.getByTestId('tool-boxes').waitFor();await p.waitForTimeout(3300);
  const restored=await preview(p,'reopened');check('storage and config',restored===basic,p.url().slice(origin.length));
  await hit(p.getByTestId('file-button'));await shot('files');
  await hit(button(p,'> Desk').locator('..').getByRole('button',{name:'share',exact:true}));
  const url=await p.evaluate(()=>navigator.clipboard.readText());save('share',url);
  check('local share link',url.startsWith(origin+'/#/share/'));
  const to=await session();await launch(to,url);await shot('received',to);
  const received=await preview(to,'received');check('receiving original text in fresh browser',received===original);
  await hit(to.getByTestId('export-button'));await hit(button(to,'fork & edit'));await hit(button(to,'fork'));
  await to.getByTestId('tool-boxes').waitFor();const fork=await preview(to,'fork');check('recipient editable fork',fork===original);
};
