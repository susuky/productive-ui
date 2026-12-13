const {run,prepare,fs,path,doc,eq}=require('./ops.cjs')
let west=x=>x.branches[1].stops[1].books[0],east=x=>x.branches[0].stops[0].books[1],changed=(n=7)=>{let d=structuredClone(doc);d.route='冬日巡迴 📚';west(d).copies=n;return d}
function make(o){
const {p,id,mobile,base,size,a11y,shot,wait,text,b,t,key,upload,doIt}=o,ops=prepare(o),{ui,fileBtn,load,expand,select,update,changeRoute,mark,note,jump,notes,focus}=ops
let lines=[],record=(name,data)=>{lines.push({name,data});fs.writeFileSync(base+'-'+process.env.TEST+'.json',JSON.stringify(lines,null,2)+'\n')},
download=async (kind,file,expect)=>{let l=await fileBtn(kind==='raw'?'下載 JSON':'匯出工作檔');let [d]=await Promise.all([p.waitForEvent('download',{timeout:3500}),doIt(l)]);let dst=base+'-'+file+'.json';await d.saveAs(dst);let v=JSON.parse(fs.readFileSync(dst,'utf8'));let ok=kind==='raw'?eq(v,expect):null;record(file,{actualName:d.suggestedFilename(),file:dst,fullMatch:ok,west:kind==='raw'?west(v):null,east:kind==='raw'?east(v):null});console.log(file,kind,ok??Object.keys(v));return v},
dump=async (name)=>{await shot(name);let body=await text();let data={body,note:await notes.count()===1?await notes.inputValue():null};record(name,data);console.log(name,data.note,body.split('contact').pop().replace(/\s+/g,' ').slice(0,95))},
receive=async file=>{await upload(await fileBtn('匯入工作檔'),file);await wait(500);if(await p.getByRole('dialog').count()){console.log("confirmation",await p.getByRole('dialog').ariaSnapshot());await shot('confirm');let btn=b(/^(確認|匯入|取代|繼續|確定|開啟)/).last();if(await btn.count())await doIt(btn);else throw Error('confirmation still pending')}await wait(300);await dump('received-first')}
return {...ops,dump,receive,record,download}}
module.exports={run,make,west,east,changed,doc}
