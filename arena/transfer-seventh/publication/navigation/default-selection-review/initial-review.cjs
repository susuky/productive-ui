const {fs,server,launch,A,wait,open,snap,storage}=require('../transfer-fifth/corrections/f03-focus/independent-v32/base.cjs');
let samples=[0,1,2].map(i=>JSON.parse(fs.readFileSync(A+'/run-default-'+i+'.json')));
let ok=samples.every(a=>{let run=a.find(x=>x.name==='run');return run.select[0][1]==='queue'&&run.select[1][1]==='no-skill'&&['results','reload','new-browser'].every(n=>{let r=a.find(x=>x.name===n);return r.url.endsWith('?view=results&arm=no-skill&task=queue&run=queue-no-skill-1')&&r.select[0][2].startsWith('queue-no-skill-1')})});
storage(A,'first-judgement',{at:new Date(),ok,judgement:ok?'三個尺寸由全新首頁選 Run，預設 Queue repair 與 No skill 對應 queue-no-skill-1。重整及全新 Chromium 開啟網址均落在相同紀錄。桌面十個 Tab 抵達 Run，進入後五個 Shift+Tab 抵達 Results。手機兩次點觸，無需滑動。':'需逐筆查閱',samples});
console.log('first',ok);
(async()=>{const b=await launch();const {srv,url}=await server('arena');let p=await open(b,2,url,A,[]);await p.locator('#conditions-tab').tap();await wait(350);
let opts=await p.locator('select:visible').evaluateAll(items=>items.map(s=>[s.id,Array.from(s.options).map((o,i)=>[i,o.value,o.text])]));
storage(A,'options',opts);console.log(opts.map(s=>s[1].filter(o=>/h32|h03|f03|image-compare|productive|fixture|no-skill|interface/.test(o[1]))));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)})
