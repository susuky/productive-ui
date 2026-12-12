// From the project root, run node evidence/fourth-delivery-recheck/work.cjs [phone|desktop]
const {chromium}=require('playwright');
const fs=require('node:fs');
const work='https://susuky.github.io/productive-ui/work/';
const mobile=process.argv[2]!=='desktop';
const day=new Date();
day.setUTCDate(day.getUTCDate()+((2-day.getUTCDay()+7)%7||7));
const pickup=day.toISOString().slice(0,10);
const phone={viewport:{width:340,height:570},isMobile:true,hasTouch:true};
const desk={viewport:{width:1366,height:830}};
const hit=(el,k='Enter')=>mobile?el.tap():el.press(k);
const text=async p=>(await p.locator('body').innerText()).replace(/\n+/g,' | ');
async function run(){
 const b=await chromium.launch({channel:'chrome'});
 try{
 const index=await b.newPage(mobile?phone:desk);
 await index.goto(work);
 const use=index.locator('button[value=browser]');
 if(await use.isVisible()) await hit(use);
 else await index.locator('select#project-type').selectOption('browser');
 const links=index.locator('a:visible').filter({hasText:'Open app'});
 const urls=await links.evaluateAll(els=>els.map(e=>e.href));
 console.log('Work',urls.length,b.version(),mobile?'touch':'keyboard',new Date().toISOString());
 for(const url of urls){
  const name=url.split('productive-ui/')[1].replace(/^(apps|studies)\//,'').split('/')[0];
  const open=async opts=>{
    const page=await b.newPage(opts);
    page.setDefaultTimeout(6500);
    await page.goto(url,{waitUntil:'domcontentloaded'});
    return page;
  };
  let p=await open({...(mobile?phone:desk),locale:'zh-TW'}),file;
  const observation=[];
  const fields=async values=>{
    for(const [k,v] of Object.entries(values))await p.locator('#'+k+',[name='+k+']').first().fill(v);
  };
  const id=k=>p.locator('#'+k),fill=(k,v)=>id(k).fill(v);
  const button=name=>p.getByRole('button',{name,exact:true}).first();
  const act=n=>hit(button(n)),key=n=>button(n).press("Enter");
  const reload=async()=>{await p.reload();await p.waitForTimeout(225)};
  const check=async re=>{
    await p.waitForTimeout(225);
    const m=(await text(p)).match(re);
    if(!m)throw Error('missing '+re);
    observation.push(m[0]);
  };
  const download=async n=>{
    const [d]=await Promise.all([p.waitForEvent('download'),act(n)]);
    file=fs.readFileSync(await d.path());
    observation.push(d.suggestedFilename());
    return file.toString();
  };
  const transfer=async(sel,pre)=>{
    await p.context().close();
    p=await open({...desk,locale:'en-US'});
    if(pre)await key(pre);
    await p.locator(sel).setInputFiles({name:'review.json',mimeType:'application/json',buffer:file});
    await p.waitForTimeout(230);
  };
  const tests={
    'fieldwork':async()=>{
      await act('New');
      await fields({title:'Cloud 月',width:'3',rows:'2',times:'7'});
      await act('Create');
      await act(/Row 1, bead 1/);
      await act('Undo');
      await act(/Row 2, bead 3/);
      await act('Weave');
      await act(/Finish row 1/);
      await reload();
      await check(/Cloud 月/);
      await act('Export');
      await download('Download pattern (.json)');
      await transfer('#file','Patterns');
      await check(/Row 2 of 14/);
      await check(/39/);
    },
    'scope':async()=>{
      await act('建立提案');
      await fields({'proposal-title':'Alpine 月'});
      await act('新增項目');
      await p.getByLabel('項目名稱').fill('背景');
      await p.getByLabel('數量',{exact:true}).fill('2');
      await p.getByLabel('單價',{exact:true}).fill('310');
      await p.locator('select[id^=mode]').selectOption("optional");
      await check(/TWD 0/);
      await p.locator('select[id^=mode]').selectOption("selected");
      await check(/TWD 620/);
      await reload();
      await check(/TWD 620/);
      await hit(p.locator('summary[aria-label="更多操作"]'));
      await download("匯出全部提案");
      await transfer('#import-file');
      await button('Import proposals').press("Enter");
      await p.waitForTimeout(150);
      await check(/TWD 620/);
    },
    'recall':async()=>{
      await act("匯入 CSV");
      await fill("csv-name","Words");
      await fill('csv-source','front,back\n"Hi, all",嗨\nRun,跑步');
      await id('header').check();
      await act('預覽');
      await act('匯入');
      await act("看答案");
      await act(/記住了/);
      await act("復原");
      await check(/Hi, all/);
      await act(/記住了/);
      await reload();
      await check(/Run/);
      await act("備份");
      await download("匯出所有牌組為 JSON");
      await transfer('#backup-file',/Backup|Back up/i);
      await key('Import');
      await p.waitForTimeout(170);
      await check(/Run/);
      await key(/復原|Undo/);
      await check(/Hi, all/);
    },
    'coffee-notes':async()=>{
      await act('記一杯');
      await fields({bean:'仲夏月',dose:'18',water:'292',notes:'第一口有花香'});
      await act('白花');
      await act('儲存筆記');
      await reload();
      await check(/仲夏月/);
      if(mobile) await act('筆記');
      await hit(p.locator('summary').first());
      const notes=await download('匯出筆記'); observation.push(notes.includes('第一口有花香'),notes.includes('果丁丁'));
    },
    'margin':async()=>{
      await act(/Save The Shape/);
      await act(/Save Rooms/);
      await hit(id("list-nav"));
      await act(/Remove The Shape/);
      await act('Undo');
      await reload();
      await hit(id("list-nav"));
      await check(/02 books/);
      await check(/Rooms for Looking/);
      await check(/The Shape of a Quiet Day/);
    },
    'morrow-press':async()=>{
      await fill('quantity','93');
      await hit(id('save'));
      await check(/47\.25/);
      await act('Undo save');
      await fill('quantity','95');
      await hit(id('save'));
      await reload();
      observation.push(await id('quantity').inputValue());
      const quote=await download('Download quote');
      observation.push(quote.includes('95'),quote.includes('MP-1042'));
    },
    'frame-studio':async()=>{
      await p.locator('.record').first().waitFor({state:'attached'});
      await hit(id('new-job'));
      await fields({title:'松風',width:'35',height:'40',customer:'Lin',phone:'0900000000'});
      await hit(id('save-job'));
      await check(/NT\$1,192/);
      await act(/鋁框 · 低反光/);
      await hit(id('save-job'));
      await reload();
      await check(/NT\$1,214/);
      const quote=await download('下載報價');
      observation.push(quote.includes('松風'),quote.includes('1,214'));
    },
    'festival':async()=>{
      await act(/Add to my day: The/);
      await act(/Add to my day: Letters/);
      await check(/Overlaps with Letters in Motion/);
      await act(/My day/);
      await act(/Remove The Shape/);
      await reload();
      await act(/My day/);
      await check(/55 min/);
      await check(/No overlaps/);
    },
    'plain-brief-photography':async()=>{
      await act(/收藏：巷口/);
      await act(/選家庭/);
      await fields({people:'3',purpose:'家庭合影',notes:'保留窗外',name:'Yu',contact:'yu@example.com'});
      await act('儲存草稿');
      await reload();
      await check(/巷口的日常/);
      await hit(p.getByText('下載詢問',{exact:true}));
      const letter=await download('純文字 .txt');
      observation.push(letter.includes('家庭日常'),letter.includes('保留窗外'));
    },
    'demo':async()=>{
      await fields({subject:'Booking two',name:'Yu',body:'May I join?',email:'yu@example.com'});
      await act('Save conversation');
      await reload();
      await check(/Booking two/);
      await fill("reply-text","Tuesday at 3.");
      await key('Save reply');
      await reload();
      await check(/Tuesday at 3/);
      if(mobile) await hit(p.locator('summary[aria-label^="Workspace"]').first());
      await key(/Analytics/);
      await check(/Analytics/);
    },
    'plain-brief-bookshop':async()=>{
      await act(/預留《沿著/);
      await hit(id('cartButton'));
      await act(/增加《沿著/);
      await check(/720/);
      await act(/減少《沿著/);
      await fields({customerName:'Yu',customerContact:'yu@example.com',pickupDate:pickup});
      await act('確認預留');
      await check(/YB-0001/);
      await hit(p.getByText('下載預留單',{exact:true}));
      const ticket=await download('預留單 .html');
      observation.push(ticket.includes('360'));
      await reload();
      await hit(id("navDesk"));
      await check(/YB-0001/);
    },
    'borrowed-workshop':async()=>{
      await act(/歸還 充電/);
      await fields({note:'附件齊'});
      await act("歸還");
      await check(/待領取2/);
      await act('復原');
      await reload();
      await check(/陳美玲/);
      await check(/下一位 楊子晴/);
    },
    'mend':async()=>{
      await act(/Resolve Priya Shah overlap between Toasters/);
      await p.locator('input[value=s1]').check();
      await key("Save assignment");
      await check(/Overlaps 1/);
      await hit(id("undo"));
      await reload();
      await check(/Overlaps 2/);
    },
    'release-queue':async()=>{
      await act(/Billing worker/);
      await id("owner").selectOption({label:"Mina"});
      await reload();if(!await id('archive').isVisible())await act(/Billing worker/);
      observation.push(await id('owner').inputValue());
      await hit(id("archive"));
      await key("Undo");
      const csv=await download('Export CSV');
      observation.push(csv.split('\n').find(s=>s.includes('REL-107')),csv.split('\n').find(s=>s.includes('REL-105')));
    },
    'cue-desk':async()=>{
      await hit(id('empty-create'));
      await fields({title:'雙人舞',date:pickup,lead:'徐',doors:'19:00',start:'19:30',notes:'試燈'});
      await act('儲存');
      await hit(id('new-task'));
      await fields({title:'音量檢查',time:'19:10',owner:'葉'});
      await act('儲存');
      await hit(p.getByLabel('完成 音量檢查'),'Space');
      await check(/1 \/ 1/);
      await reload();
      await check(/雙人舞/);
    },
    'shoe-bench':async()=>{
      await act(/接件/);
      await fields({customer:'余',phone:'0988000000',shoe:'球鞋',repair:'換鞋帶',quote:'140',amountReceived:'60',pickupDate:pickup,pickupTime:'16:20'});
      await act('儲存維修單');
      await check(/NT\$ 80/);
      await act('修好了');
      await act(/收尾款/);
      await check(/已付清/);
      await act('撤回收款');
      await check(/NT\$ 80/);
      await act(/收尾款/);
      await act("記錄已通知");
      await reload();
      await check(/已付清|NT\$ 140/);
      await act("完成取件");
      await check(/已取件/);
    }
  };
  try {
   await p.waitForTimeout(720);
   const width=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
   await tests[name]();
   console.log(name,width,JSON.stringify(observation));
  }catch(e){
   console.log("Investigate",name,e.message.slice(0,285),(await text(p)).slice(-245));
   process.exitCode=1;
  }finally{await p.context().close()}
 }
 }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});

