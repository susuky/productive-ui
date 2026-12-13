const {write,settle,ensure}=require('./common.cjs');
const fs=require('fs'),path=require('path');
async function save(w,kind,phase='out'){
 const {p,alias:a,dir,step,btn,role,log,snap,jump}=w;
 let button;
 if(kind==='standards'){
 await jump('標準品');
 button=a==='V05'?btn('匯出 CSV',role('region','標準品')):btn(/^匯出標準品/);
 }else if(kind==='results'){
 await jump('未知樣本');
 button=btn(/^匯出.*結果/);
 }else button=btn('儲存工作檔');
 const pending=p.waitForEvent('download',{timeout:7000}).catch(()=>null);
 await step(button,'下載 '+kind);
 const d=await pending;
 if(!d)throw Error('No download: '+kind);
 const rel=path.join(phase,kind,d.suggestedFilename()),target=path.join(dir,rel);
 ensure(path.dirname(target));await d.saveAs(target);
 log('download',{kind,phase,file:rel});return path.resolve(target);
}
function originalFile(dir,kind,phase='out'){
 const base=path.join(dir,phase,kind);return path.resolve(base,fs.readdirSync(base)[0])
}
module.exports={save,originalFile};
