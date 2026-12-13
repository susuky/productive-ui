const {fs,path,root,group,read,entries,dims,input,wait,write,run,open,screen,snap}=require('./common.cjs');
const btn=(o,name)=>o.p.getByRole('button',{name,exact:typeof name==='string'});
const text=(o,name)=>o.p.getByText(name,{exact:typeof name==='string'});
const hit=async(o,l,button=false)=>{if(o.mobile)await l.tap();else if(button)await l.press('Enter');else await l.click();await wait(65)};
const press=async(o,name)=>hit(o,btn(o,name),true);
const note=o=>o.p.getByRole('textbox',{name:/筆記/});
const summary=async o=>(await snap(o)).split('\n').filter(s=>!/(Click to|Drag to|rowgroup|table|cell|row\b)/.test(s)).join('\n');
const entriesAt=async o=>(await o.p.getByRole('row',{name:/^(欄位 )?copies\s*:/}).allInnerTexts()).map(x=>x.replace(/\s/g,''));
const pick=(o,val)=>o.p.getByRole('row',{name:/^(欄位 )?copies\s*:/}).getByText(String(val),{exact:true});
const menu=async(o,work)=>{if(o.mobile && await btn(o,work?'工作檔':'JSON').count())await press(o,work?'工作檔':'JSON')};
async function upload(o,file=input){const work=file!==input;await menu(o,work);const [fc]=await Promise.all([o.p.waitForEvent('filechooser'),press(o,work?'匯入工作檔':'載入 JSON')]);await fc.setFiles(file);await wait(260)}
const expand=async o=>{await press(o,/全部展開|展開全部|Expand all fields/);await wait(90)};
async function edit(o,from,to){
 const target=pick(o,from);await hit(o,target);
 await o.p.keyboard.press('Control+a');await o.p.keyboard.insertText(String(to));await o.p.keyboard.press('Tab');await wait(300);
}
const mode=async(o,name)=>{await press(o,/切換 Tree|Tree ▾|Code ▾/);await hit(o,text(o,new RegExp('^'+name+'\\s*(?:>|▸)?$','i')).last(),true);await wait(220)};
module.exports={btn,text,hit,press,note,summary,entriesAt,pick,menu,upload,expand,edit,mode};
