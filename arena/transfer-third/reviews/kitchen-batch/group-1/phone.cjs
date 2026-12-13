const {fs,path,root,load,products,sizes,input,settle,snapshot,open,run,save}=require('./common.cjs')
const {plan}=require('./planv4.cjs')
const {download,reopen}=require('./desktop.cjs')
const dir=process.argv[2]||'phone',source=process.argv[3]||'flow'
async function go(b,v,size){
 const f=dir+'/'+v.alias+'-'+size.join('x'),p=await open(b,v,size),u=plan(p,v,f)
 let step='open'
 try{
 const work=path.resolve(source,v.alias+'-1440x900-work.json')
 await u.upload(/^開啟工作檔/,[work])
 if(await p.getByRole('dialog').count()){
   await snapshot(p,f+'-pending')
   const confirm=p.getByRole('dialog').getByRole('button',{name:/^(確定|確認|開啟|取代|載入|匯入|繼續|套用|覆蓋)/})
   if(await confirm.count()!=1)throw new Error('確認對話框 '+await p.getByRole('dialog').ariaSnapshot())
   await u.act(confirm)
 }
 await settle(p,350)
 await snapshot(p,f+'-received-first')
 const initial=await u.read()
 console.log(f,initial.match(/(?:spinbutton|textbox).*$/m)?.[0],initial.match(/heading "蔥花蛋拌飯".*$/m)?.[0])
 if(!/heading "蔥花蛋拌飯"/.test(initial)||!/(?:spinbutton|textbox).*"1"/.test(initial))throw new Error('未見目標或 1 份')
 step='phone edit'
 for (let i=0;i<2;i++){
  const box=await u.btn(/^增加一份$/).boundingBox()
  if(!box||box.x<0||box.y<0||box.x+box.width>size[0]||box.y+box.height>size[1])throw new Error('第一畫面內無完整加號')
  u.record('touchscreen.tap',box);await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);await settle(p,130)
 }
 await snapshot(p,f+'-three')
 step='lime';await u.add(4);await u.edit(-1);await snapshot(p,f+'-lime')
 step='shopping';if(v.alias==='V32')await u.act(/^購物清單$/)
 else if(v.alias==='V30')await u.act(p.getByRole('link',{name:'購物清單'}))
 await settle(p,450);await snapshot(p,f+'-shopping')
 step='csv';await download(p,u,/^下載 CSV/,f+'-phone.csv')
 step='reopen';const q=await reopen(p,u,f+'-reopen'),uq=plan(q,v,f+'-reopen')
 if(v.alias==='V32')await uq.act(/^購物清單$/)
 if(v.alias==='V30')await uq.act(q.getByRole('link',{name:'購物清單'}))
 await settle(q,400);await snapshot(q,f+'-reopen-shopping')
 await download(q,uq,/^下載 CSV/,f+'-reopen.csv')
 console.log(f,'done')
 }catch(e){console.log(f,step,String(e).slice(0,230));const page=p.context().pages()[0];if(page)await snapshot(page,f+'-error');fs.writeFileSync(f+'-error.log',step+'\n'+String(e))}finally{await p.context().close()}
}
run(async b=>{fs.mkdirSync(dir,{recursive:true});for(const v of products)if(!process.argv[4]||process.argv.slice(4).includes(v.alias)){for(const size of sizes.slice(1))await go(b,v,size)}})
