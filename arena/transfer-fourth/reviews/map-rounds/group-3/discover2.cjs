const {entries,sizes,start,open,wait,input,shot,aria,save}=require('./base.cjs')
const {btn,tap,imp}=require('./discover.cjs'),{receive}=require('./routes.cjs')
const {press,short,write,change,record,editVals}=require('./human.cjs')
start(async b=>{
 for(let {alias:a} of entries){
 let p=await open(b,a,sizes[0]),log=[]
 try{
  await receive(p)
  if(a!=='V34'){
   await press(p,btn(p,/匯出/).first(),log,'匯出')
   console.log(a,(await aria(p)).split('\n').filter(t=>/JSON|CSV|匯出|交接檔|下載|選單/.test(t)).join('\n'))
   await p.keyboard.press('Escape')
  }
  await press(p,btn(p,/^全館$/),log,'全館')
  await wait(p)
  await press(p,btn(p,/^新增巡點$/),log,'新增')
  let x=['V31','V30'].includes(a)?230:620
  await p.mouse.click(x,640); await wait(p)
  console.log(a,'add',(await aria(p)).split('\n').filter(t=>/新增|儲存|確認|textbox|spinbutton|備註|輸入|取消|07|建立|位置|刪除/.test(t)).join('\n'))
  await shot(p,'explore/'+a+'-add')
 }catch(e){console.log('error',a,e.message.substring(0,240))}
 await p.context().close()
 }
})
