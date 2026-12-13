require('./lib.cjs').run(async ({id,shot,a11y,upload,b,text,doIt,t,mobile,key,p,wait,base})=>{
p.on('dialog',d=>{console.log(d.message());d.accept()})
let brief=async()=>console.log((await a11y()).split('\n').filter(x=>/button|textbox|dialog/.test(x)&&!/(Click to|Drag to|img|Previous|Enter|Filter|Sort |全部收合|轉換|排序)/.test(x)).map(x=>x.trim()).join('|').slice(0,450))
if(!await b('載入 JSON').count()){await brief();return}
await upload(b('載入 JSON'));await shot('initial');console.log((await text()).slice(-170));await brief()
if(!await t('詠芯').count()){console.log('not displayed');return}
await doIt(b(/Expand all fields|全部展開/));console.log("west",await p.getByRole('cell',{name:'4',exact:true}).count())
let l=t('4').first();if(mobile)await l.tap();else await l.focus();await key('Control+a');await p.keyboard.insertText('7');await key('Tab');await wait();console.log((await text()).slice(-230))
await doIt(b(/Tree/));console.log((await a11y()).split('\n').filter(x=>x.includes('Code')).slice(0,2))
})
