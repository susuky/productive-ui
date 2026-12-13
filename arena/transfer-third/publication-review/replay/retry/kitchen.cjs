'use strict'
const {file,id,shot,wait,btn,choose,center,series,root,fs,path}=require('./common.cjs')
async function journey(p,r,key){
 const work=path.join(root,'reviews','kitchen-batch','group-2','downloads',r.alias,'work.json')
 await choose(p,btn(p,/開啟工作檔/),work)
 if(await p.getByRole('dialog').count()){
   await p.getByRole('dialog').getByRole('button',{name:/匯入|開啟|覆蓋|替換|確認|載入|取代/}).tap()
   await wait(p,300)
 }
 const field=p.getByRole('spinbutton',{name:/蔥花蛋拌飯/})
 const read=async()=>({amount:await field.inputValue(),openDialog:await p.getByRole('dialog').count(),screenText:(await p.locator('body').innerText()).slice(0,380)})
 if(r.variant==='hit-area')await p.addStyleTag({content:'.identity::before {pointer-events:none}'})
 r.initial=await read()
 r.plus=await center(p,btn(p,/^增加.*蔥花蛋拌飯/))
 r.added=await read()
 await shot(p,key+'-added')
 r.minus=await center(p,btn(p,/^減少.*蔥花蛋拌飯/))
 r.corrected=await read()
 await shot(p,key+'-corrected')
}
series('kitchen',[['V27','original'],['V09','original'],['V09','hit-area']],journey,r=>JSON.stringify({plus:r.plus.hit,minus:r.minus,amounts:[r.initial.amount,r.added.amount,r.corrected.amount],dialog:r.corrected.openDialog})).catch(e=>{console.error(e);process.exitCode=1})
