const {UI,serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path}=require('./ui.cjs');
const originalNote=sample.attendees[10].notes,firstNote='已到場，2 人\n請備字幕',returnNote='已到場，3 人\n已備字幕';
class Work extends UI{
 row(id){return this.btn(new RegExp('^開啟.*'+id))}
 async openRow(id){
 const l=this.row(id);await this.activate(l,'開啟 '+id);await stable(this.p);
 this.rec('show details',{id,heading:await this.p.getByRole('heading').allTextContents(),note:await this.role('textbox',/備註/).inputValue(),checked:await this.role('checkbox').isChecked()})
 }
 async input(kind,v,tag){
 const text=this.role(kind==='notes'?'textbox':'searchbox',kind==='notes'?/備註/:undefined);
 const p=this.p,old=await text.inputValue(),kb=p.keyboard;
 let initial;
 if(this.mob){const {x,y,r}=await this.point(text,kind);
 let tx=Math.round(r.x+r.width-22),ty=Math.round(Math.min(this.h-15,r.y+r.height-13));
 if (!await text.evaluate((e,[x,y])=>document.elementFromPoint(x,y)===e,[tx,ty])){tx=x;ty=y}
 await p.touchscreen.tap(tx,ty);initial={x:tx,y:ty,rect:r}
 }else await this.focus(text,kind);
 const focused=await this.isActive(text);
 this.rec('first field focus',{kind,tag,old,focused,initial,position:await this.position()});
 if(!focused)throw Error('第一次進入欄位失去焦點 '+kind);
 if(old){
 if(!this.mob)await kb.press('Control+a');
 else{for(let i=0;i<old.length;i++)await kb.press('Backspace');const remaining=await text.inputValue();this.rec('erase',{kind,tag,remaining});if(remaining!==''){for(let j=0;j<remaining.length;j++)await kb.press('Delete')}}
 }
 const put=async c=>{if(c==='\n')await kb.press('Enter');else if(/[A-Za-z0-9 ]/.test(c))await kb.type(c);else await kb.insertText(c)};
 await put(v[0]||'');if(v===''&&!this.mob&&old)await kb.press('Backspace');
 this.rec('first character',{kind,tag,request:v[0]||'',received:await text.inputValue(),focused:await this.isActive(text)});
 for(const c of v.slice(1))await put(c);
 await p.waitForTimeout(135);const received=await text.inputValue();this.rec('entry',{kind,tag,request:v,received,focused:await this.isActive(text)});
 if(received!==v)throw Error('輸入結果有差異 '+received);
 }
 async edit(note,tag,check=true){
 const cb=this.role('checkbox');if(await cb.isChecked()!==check){
 await this.activate(cb,'已報到','Space');this.rec('toggle',{tag,checked:await cb.isChecked()});
 if(await cb.isChecked()!==check)throw Error('勾選狀態未改變')}
 await this.input('notes',note,tag);await this.shot(tag+'-editing');
 await this.click(/^儲存/);await stable(this.p);this.rec('save',{tag,position:await this.position()})
 }
 async start(){
 await this.shot('initial');await this.openImport();await this.shot('imported-first');
 await this.openRow('C111');await this.shot('p011-open');
 await this.edit(firstNote,'p011-first');
 await this.shot('save-immediate');
 await this.shot('active',4600);
 }
}
module.exports={Work,originalNote,firstNote,returnNote,serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path};
