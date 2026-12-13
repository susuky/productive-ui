const {fs,path,out,entries,sizes,session,write,aria,press,adjust,add,select,upload,settle,titles,spin,B,shot}=require('./ui.cjs')
const {record,download,failed}=require('./desktop.cjs')
async function phone(fresh,a,dim){
 const key=a+'-'+dim.join('x'),n='mobile/'+key+'-',d='downloads/'+a+'/',work=path.join(out,d+'work.json')
 const p=await fresh(a,dim)
 let stage='receive'
 try{
  await upload(p,[work],true)
  await settle(p)
  if(await p.getByRole('dialog').count()){
    await record(p,n+'confirmation')
    const confirm=p.getByRole('dialog').getByRole('button',{name:/匯入|開啟|覆蓋|替換|確認|載入|取代/})
    await press(p,confirm)
  }
  await record(p,n+'received-first')
  const btn=B(p,/^增加.*蔥花蛋拌飯|增加一份/)
  const field=spin(p,1)
  const identity=await aria(p)
  if(!(await field.count()))throw Error('initial egg control not shown')
  write(n+'received.json',{servings:await field.inputValue(),field:await field.boundingBox(),plus:await btn.boundingBox(),active:identity.split('\n').filter(s=>/蔥花蛋拌飯/.test(s))})
  stage='tap-increase'
  await adjust(p,a,1,3);await record(p,n+'egg3')
  stage='add-lime'
  await add(p,a,[4])
  await settle(p)
  await adjust(p,a,4,1)
  await record(p,n+'lime1')
  stage='shopping'
  if(a==='V05')await press(p,/^購物清單/)
  if(a==='V18')await press(p,/查看購物清單/)
  await record(p,n+'shopping')
  await download(p,/CSV/,d+dim.join('x')+'.csv')
  stage='reopen'
  const url=p.url(),q=await p.context().newPage()
  await p.close()
  await q.goto(url);await settle(q)
  await record(q,n+'reopen')
  if(a==='V27')await press(q,'切換菜色')
  if(a==='V09')await press(q,/^切換菜色/)
  if(a==='V05'&&!(await spin(q,4).count()))await press(q,/^本次備餐/)
  await record(q,n+'plan')
  console.log('phone',key,'done')
 }catch(e){await failed(p.isClosed()?p.context().pages()[0]:p,key+'-'+stage,e)}
 finally{await p.context().close()}
}
session(async fresh=>{
 for(const {alias:a} of entries){
  if(process.env.ALIAS&&!process.env.ALIAS.includes(a))continue
  for(const dim of sizes.slice(1)){
   if(process.env.DIM&&!process.env.DIM.includes(dim.join('x')))continue
   if(process.env.SKIP&&fs.existsSync(path.join(out,'mobile/'+a+'-'+dim.join('x')+'-plan.png')))continue
   await phone(fresh,a,dim)
  }
 }
})
