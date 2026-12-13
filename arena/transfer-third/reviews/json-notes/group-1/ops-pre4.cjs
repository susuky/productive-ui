const {run,fs,path,input,doc,eq}=require('./lib.cjs')
const prepare=({p,id,width,height,size,mobile,wait,shot,text,a11y,b,t,key,doIt,upload,base,ctx})=>{
let action=async l=>{if(mobile&&id==="V28"&&width===320){await l.focus();await key('Enter');await wait(200)}else await doIt(l)},ui=async()=>console.log((await a11y()).split('\n').filter(x=>/button|textbox|dialog|menuitem|tab |combobox/.test(x)&&!/(Click to|Drag to|img|Previous|Filter|Sort |全部收合|轉換|排序|Expand|Collapse|Ctrl|Next result)/.test(x)).map(x=>x.trim()).join('|').slice(0,1000)),
fileBtn=async(name)=>{if(!await b(name).count())await doIt(b(id==='V29'?(name.includes('JSON')?'JSON':'工作檔'):'檔案'));return b(name)},
load=async()=>{await upload(await fileBtn('載入 JSON'));await wait(200)},
expand=async()=>{await action(b(/Expand all fields|全部展開/));await wait()},
cell=(value,index=0)=>p.getByRole('cell',{name:String(value),exact:true}).nth(index).getByText(String(value),{exact:true}),
focus=async l=>{if(mobile)await l.tap();else await l.focus();await wait(120)},
select=async(v,i=0)=>focus(cell(v,i)),
update=async(oldV,newV,i=0)=>{await select(oldV,i);await key('Control+a');await p.keyboard.insertText(String(newV));if(mobile)await p.getByRole('cell',{name:'copies',exact:true}).nth(4).tap();else await key('Tab');await wait(400)},
mode=async(name)=>{await action(b(name==='Code'?'Tree ▾':'Code ▾'));if(mobile&&id==='V29')await b(name).tap({position:{x:15,y:10}});else await action(b(name));await wait(280)},
onDialog=d=>{console.log('dialog',d.message());return d.accept()}
p.on('dialog',onDialog)
let changeRoute=async()=>{await mode("Code");if(mobile)await p.touchscreen.tap(98,148);else await p.getByRole('textbox',{name:/Cursor/}).focus();await key("Control+a");let after=structuredClone(doc);after.branches[1].stops[1].books[0].copies=7;after.route="冬日巡迴 📚";await p.keyboard.insertText(JSON.stringify(after,null,2));await wait(300);await mode("Tree");await expand()}
return {changeRoute,ui,fileBtn,load,expand,cell,focus,select,update,mode}}
module.exports={prepare,run,fs,path,input,doc,eq}

