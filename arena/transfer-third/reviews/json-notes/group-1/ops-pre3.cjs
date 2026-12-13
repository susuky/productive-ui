const {run,fs,path,input,doc,eq}=require('./lib.cjs')
const prepare=({p,id,width,height,size,mobile,wait,shot,text,a11y,b,t,key,doIt,upload,base,ctx})=>{
let ui=async()=>console.log((await a11y()).split('\n').filter(x=>/button|textbox|dialog|menuitem|tab |combobox/.test(x)&&!/(Click to|Drag to|img|Previous|Filter|Sort |全部收合|轉換|排序|Expand|Collapse|Ctrl|Next result)/.test(x)).map(x=>x.trim()).join('|').slice(0,1000)),
fileBtn=async(name)=>{if(!await b(name).count())await doIt(b(id==='V29'?(name.includes('JSON')?'JSON':'工作檔'):'檔案'));return b(name)},
load=async()=>{await upload(await fileBtn('載入 JSON'));await wait(200)},
expand=async()=>{await doIt(b(/Expand all fields|全部展開/));await wait()},
cell=(value,index=0)=>p.getByRole('cell',{name:String(value),exact:true}).nth(index).getByText(String(value),{exact:true}),
focus=async l=>{if(mobile)await l.tap();else await l.focus();await wait(120)},
select=async(v,i=0)=>focus(cell(v,i)),
update=async(oldV,newV,i=0)=>{await select(oldV,i);await key('Control+a');await p.keyboard.insertText(String(newV));if(mobile)await t('copies').nth(4).tap();else await key('Tab');await wait(400)},
mode=async(name)=>{await doIt(b(name==='Code'?'Tree ▾':'Code ▾'));await doIt(b(name));await wait(400)},
onDialog=d=>{console.log('dialog',d.message());return d.accept()}
p.on('dialog',onDialog)
return {ui,fileBtn,load,expand,cell,focus,select,update,mode}}
module.exports={prepare,run,fs,path,input,doc,eq}

