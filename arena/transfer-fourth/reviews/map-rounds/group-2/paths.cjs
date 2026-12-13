const {run,aliases,sizes,sample,sleep,say,T,R,snap,ui,fs,path}=require('./common.cjs')
const {btn,go,load,short,input}=require('./actions.cjs')
const print=async p=>say((await ui(p)).split('\n').filter(l=>/heading|匯出|取消|CSV|交接|匯入|儲存|復原|刪除|確定|新增|備註|textbox|spinbutton|位置|放置|選取|完成"|返回/.test(l)).join('\n'))
run(async({open})=>{
 for(let a of aliases){
  let p=await open(a)
  try{
   say('DOS',a);await load(p)
   if(await input(p,'備註').count())await go(p,'取消編輯')
   await go(p,'匯出');await print(p)
   await p.keyboard.press('Escape')
   await go(p,'新增巡點');say('ADD',a);await print(p)
   await p.mouse.click(a==='V01'||a==='V12'?700:335,569)
   await sleep(360);say('ON',a);await print(p)
   await p.reload();await sleep(490)
   if(await input(p,'備註').count())await go(p,'取消編輯')
   await go(p,/東側讀卡機/)
   await go(p,'刪除');say('DEL',a);await print(p)
   if(await p.getByRole('dialog').count()){
    await go(p,p.getByRole('dialog').getByRole('button',{name:/刪除/}));say('AFTER',a);await print(p)
   }
  }catch(e){say('FAIL',e.message)}
  await p.context().close()
 }
}).catch(e=>{console.error(e);process.exitCode=1})
