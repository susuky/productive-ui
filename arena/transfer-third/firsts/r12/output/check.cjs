/*
設計與自查
1. 週末採買者在 1440 × 900 桌面備餐，在 360 × 640 手機調整份數。
2. 空白時先匯入，工作中由食譜加入菜色、改份數，到市場勾選清單。工作檔放頁頭，原檔留在菜名下。
3. 食譜庫、備餐和清單沿閱讀方向並排。手機開檔先呈現上次調整的菜，省去翻找。
4. 像菜市場回家攤開的食譜和採買紙單，菜色與數字先入眼。
5. Noto Serif CJK TC 粗標題，Noto Sans CJK TC 常規正文。米白紙面、蔬葉綠主操作和選取底，手繪 SVG 菜籃、蕃茄與碗盤。
6. 按壓回饋、展開明細短淡入，首次靜態呈現。覆核空白、匯入、檔案錯誤、移除/復原、改量、儲存與跨裝置重開。
*/
const fs=require('node:fs');
const http=require('node:http');
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
const source=fs.readdirSync('input/samples').map(f=>path.resolve('input/samples',f));
const recipes=source.map(p=>JSON.parse(fs.readFileSync(p)));
const server=http.createServer((req,res)=>{
  const f=req.url.endsWith('/') ? 'index.html' : path.basename(req.url.split('?')[0]);
  const filename='site/'+f;
  const mime={html:'text/html',js:'text/javascript',svg:'image/svg+xml',css:'text/css'}[f.split('.').at(-1)];
  if(!mime || !fs.existsSync(filename)){res.writeHead(404);res.end('missing');return}
  res.setHeader('Content-Type',mime+';charset=utf-8');
  fs.createReadStream(filename).pipe(res);
});
function expected(counts){
  const items={};
  recipes.forEach((r,i)=>{
    for(let x of r.ingredients){
      const key=[x.itemId,x.name,x.variant].join(',')+':'+x.unit;
      items[key]=(items[key]||0)+x.quantity/r.servings*counts[i];
    }
  });
  return Object.entries(items).map(([key,n])=>{
    let [name,unit]=key.split(':');
    return name+','+n+','+unit;
  }).sort();
}
const checks=[];
const ok=message=>{checks.push(message);console.log('通過',message)};
async function run(){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});
  const messages=[];
  const url=`http://127.0.0.1:${server.address().port}/meal/planner/site/index.html`;
  const action=(page,act,n)=>page.locator(`button[data-act="${act}"]${n===undefined?'':`[data-i="${n}"]`}:visible`).first();
  async function pageFor(width,height){
    const phone=width<500;
    const ctx=await browser.newContext({acceptDownloads:true,viewport:{width,height},isMobile:phone,hasTouch:phone,locale:'zh-TW'});
    const page=await ctx.newPage();
    page.on('pageerror',e=>messages.push(e.message));
    page.on('console',m=>{if(m.type()==='error')messages.push(m.text())});
    page.setDefaultTimeout(4000);
    await page.goto(url);
    return page;
  }
  async function screenshot(page,name,full=false){
    await page.waitForTimeout(220);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
    assert(overflow<=0,'水平溢出 '+name+' '+overflow);
    await page.screenshot({path:'output/'+name+'.png',fullPage:full});
  }
  async function down(page,act,name){
    const [d]=await Promise.all([page.waitForEvent('download'),action(page,act).click()]);
    await d.saveAs('output/'+name);
    return fs.readFileSync('output/'+name,'utf8');
  }
  async function verify(page,counts,file){
    const rows=expected(counts);
    const data=(await down(page,'csv',file)).trimEnd().split(/\r?\n/);
    assert.equal(data.shift(),'itemId,name,variant,quantity,unit');
    assert.deepEqual(data.sort(),rows);
    let shown=await page.locator('.shopping label').allTextContents();
    shown=shown.map(x=>x.replace(/\s+/g,'')).sort();
    const wanted=rows.map(x=>x.split(',').slice(1).join('')).sort();
    assert.deepEqual(shown,wanted);
    ok(file+' 畫面及 UTF-8 CSV 共 '+rows.length+' 組，逐列吻合，份數 '+counts.join('、'));
  }
  async function upload(page,act,files){
    const [chooser]=await Promise.all([page.waitForEvent('filechooser'),action(page,act).click()]);
    await chooser.setFiles(files);
  }
  try{
    const p=await pageFor(1440,900);
    for(let [i,f] of source.entries()){
      await upload(p,'import',f);
      await p.locator('.recipe').nth(i).waitFor();
    }
    await screenshot(p,'library');
    ok('透過檔案選擇器逐次匯入四道食譜，食譜庫保留四道');
    const servings=[3,1,2,3];
    for(let i=0;i<4;i++){
      await action(p,'add',i).click();
      await p.locator('#servings').fill(String(servings[i]));
      await p.keyboard.press('Enter');
    }
    await verify(p,servings,'desktop.csv');
    await screenshot(p,'desktop',true);
    const original=JSON.parse(await down(p,'recipe','original.json'));
    assert.deepEqual(original,recipes[3]);
    ok('下載調量後的單道原食譜與原始 JSON 內容相同');
    await action(p,'remove',3).click();
    assert.equal(await p.locator('.dish').count(),3);
    await action(p,'undo').click();
    assert.equal(await p.locator('#servings').inputValue(),'3');
    assert.equal(await p.locator('.dish').count(),4);
    await verify(p,servings,'restored.csv');
    ok('移除與復原保留菜色份數及全部購物總量');
    const extra={id:'other',title:'醃蘿蔔',servings:2,ingredients:[{itemId:'radish',name:'蘿蔔',variant:'白',quantity:300,unit:'g'}]};
    await upload(p,'import',{name:'extra.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(extra))});
    await p.locator('.recipe').nth(4).waitFor();
    await p.locator('#check-0').check();
    await p.reload();
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    assert.equal(await p.locator('.recipe').count(),5);
    assert.equal(await p.locator('.dish').count(),4);
    assert.equal(await p.locator('#servings').inputValue(),'3');
    assert(await p.locator('#check-0').isChecked());
    ok('重新整理後保留五道食譜、四道備餐、正在調量的菜與採買勾選');
    const work=JSON.parse(await down(p,'export','work.json'));
    assert.deepEqual(work.recipes,[...recipes,extra]);
    assert.deepEqual(work.plan.map(entry=>entry.servings),servings);
    assert.equal(work.active,recipes[3].id);
    await upload(p,'import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{')});
    await p.locator('#warning').waitFor();
    assert.equal(await p.locator('.recipe').count(),5);
    await upload(p,'open','output/work.json');
    await p.locator('#warning').waitFor({state:'hidden'});
    ok('錯誤 JSON 顯示說明且不改舊資料，再開工作檔可恢復操作');
    await p.context().setOffline(true);
    await p.reload();
    assert.equal(await p.locator('#servings').inputValue(),'3');
    await verify(p,servings,'offline.csv');
    ok('多層 HTTP 路徑安裝後斷網重新載入及下載成功');
    const mobile=await pageFor(320,568);
    await upload(mobile,'open','output/work.json');
    const active=mobile.locator('.dish.selected');
    await active.waitFor();
    assert.equal(await active.locator('strong').textContent(),recipes[3].title);
    assert.equal(await mobile.locator('#servings').inputValue(),'3');
    for(const el of [active.locator('strong'),mobile.locator('#servings'),action(mobile,'plus')]){
      const box=await el.boundingBox();
      assert(box.y>=0 && box.y+box.height<=568 && box.x>=0 && box.x+box.width<=320,'active element outside first screen');
    }
    await screenshot(mobile,'phone-plan');
    ok('新手機情境 320×568 載入工作檔首屏顯示第四道菜、目前 3 份與增量按鈕');
    await action(mobile,'plus').tap();
    assert.equal(await mobile.locator('#servings').inputValue(),'4');
    await mobile.locator('nav [data-view=shop]').tap();
    await screenshot(mobile,'phone-shopping',true);
    await verify(mobile,[3,1,2,4],'mobile.csv');
    await mobile.locator('nav [data-view=library]').tap();
    assert.equal(await mobile.locator('.recipe').count(),5);
    await mobile.locator('nav [data-view=plan]').tap();
    await mobile.locator('#servings').fill('1.5');
    await mobile.keyboard.press('Enter');
    await mobile.locator('nav [data-view=shop]').tap();
    await verify(mobile,[3,1,2,1.5],'mobile-fractions.csv');
    ok('手機保留未加入的食譜，份數步進與鍵盤調量皆更新清單');
    const other=await pageFor(390,844);
    await action(other,'example',0).click();
    await screenshot(other,'preview');
    await action(other,'use-example').click();
    await other.locator('#servings').waitFor();
    await other.locator('nav [data-view=library]').tap();
    await upload(other,'import',source);
    await other.locator('.recipe').nth(3).waitFor();
    assert.equal(await other.locator('.recipe').count(),4);
    ok('範例預覽、加入與多檔匯入成功，相同食譜識別碼更新原資料');
const custom=await pageFor(320,568);
    const userRecipe={id:'cookbook-115',title:'青菜、白蘿蔔與香菇「雙醬」燉菜（家庭版）',servings:4,ingredients:[
      {itemId:'a-1',name:'青菜',variant:'',quantity:3.5,unit:'個'},
      {itemId:'a-2',name:'青菜',variant:'',quantity:8.125,unit:'個'},
      {itemId:'b-1',name:'調味醬',variant:'醋,"微辣"',quantity:.1,unit:'ml'},
      {itemId:'a-1',name:'青菜',variant:'',quantity:1,unit:'個'},
      {itemId:'b-1',name:'調味醬',variant:'醋,"微辣"',quantity:.2,unit:'ml'},
      {itemId:'a-2',name:'青菜',variant:'',quantity:123.456,unit:'g'}
    ]};
    await upload(custom,'import',{name:'custom.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(userRecipe))});
    await action(custom,'add',0).tap();
    await custom.locator('#servings').fill('1');
    await custom.keyboard.press('Enter');
    await screenshot(custom,'custom-dish');
    await custom.locator('nav [data-view=shop]').tap();
    await screenshot(custom,'custom-list');
    const lines=(await down(custom,'csv','custom.csv')).trim().split(/\r?\n/).slice(1);
    assert.deepEqual(lines.sort(),[
      'a-1,青菜,,1.125,個',
      'a-2,青菜,,2.03125,個',
      'a-2,青菜,,30.864,g',
      'b-1,調味醬,"醋,""微辣""",0.075,ml'
    ].sort());
    assert((await custom.locator('.shopping').textContent()).includes('a-1'));
    assert((await custom.locator('.shopping').textContent()).includes('a-2'));
    ok('長菜名、同名同品種異識別碼、同品項不同單位、重複項目、小數與 CSV 逗號雙引號皆通過');
    await custom.locator('nav [data-view=plan]').tap();
    await action(custom,'remove',0).tap();
    assert.equal(await custom.locator('.dish').count(),0);
    await action(custom,'undo').tap();
    assert.equal(await custom.locator('#servings').inputValue(),'1');
    ok('手機從單道移除至空白、復原並確認調整後份數');
    await p.context().setOffline(false);
    await p.setViewportSize({width:920,height:720});
    await screenshot(p,'tablet',true);
    ok('920×720 三欄版面無水平溢出');
    assert.deepEqual(messages,[]);
    ok('截圖狀態均無水平溢出，測試期間無瀏覽器主控台錯誤或未處理例外');
  }finally{
    await browser.close();
    fs.writeFileSync('output/results.json',JSON.stringify({checks,messages},null,2));
  }
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
