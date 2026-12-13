const {Work,originalNote,firstNote,returnNote,serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path}=require('./work.cjs');
Object.assign(Work.prototype,{
 async menuTo(dest) {
 if(!await this.btn(dest).isVisible()){await this.click(/^(活動檔案|活動檔|交班|檔案)$/);await stable(this.p)}
 },
 async file(tag,kind='json'){
 const target=kind==='json'?/^下載活動/:/^匯出目前名單/;
 await this.menuTo(target);
 const promise=this.p.waitForEvent('download',{timeout:5500}).catch(()=>null);
 await this.click(target);const download=await promise;if(!download)throw Error('下載未開始 '+tag);
 const fn=download.suggestedFilename(),file=path.join(this.folder,'native',tag,fn);fs.mkdirSync(path.dirname(file),{recursive:true});await download.saveAs(file);this.rec('native download',{tag,kind,file});
 await this.p.waitForTimeout(180);
 if(await this.btn(/^關閉(活動檔案)?$/).isVisible())await this.click(/^關閉(活動檔案)?$/);
 if(this.a==='V03'&&this.mob&&await this.btn(/^下載活動/).isVisible())await this.click('檔案');
 return path.resolve(file)
 },
 async undo(tag){await this.click(/^復原/);await this.shot(tag);this.rec('undo',{tag,position:await this.position(),context:(await this.snapshot()).split('\n').filter(t=>/復原|無法|票號|搜尋|C111|C109|C114|C112/.test(t))})},
 async selected(id){
 if(!this.mob||!await this.role('textbox',/備註/).isVisible())await this.openRow(id);
 },
 async query(v,tag){await this.input('query',v,tag);await this.shot(tag)},
 async choose(what,v,tag){
 const combo=this.role('combobox',what==='session'?/場次/:/報到/);
 if(await combo.isVisible()){
 if(this.mob)throw Error('手機未要求變更下拉選擇');
 await this.focus(combo,what);const key=['Home','ArrowDown','End'][v];
 await this.p.keyboard.press(key);this.rec('choose',{what,v,key,value:await combo.inputValue()})
 }else await this.click([/^全部 /,/^未報到 /,/^已報到 /][v]);
 await this.shot(tag)
 },
 async reopen(tag){
 const c=this.p.context(),url=this.p.url();
 await this.p.reload();await this.shot(tag+'-reload');await this.p.close();
 this.p=await c.newPage();this.p.setDefaultTimeout(2600);this.p.on('dialog',async d=>{this.rec('confirm',{message:d.message()});await d.accept()});this.touch=undefined;
 await this.p.goto(url);await this.shot(tag+'-reopened')
 },
 async saveThenUndo109(){
 await this.query('C109','07-query');await this.openRow('C109');await this.edit('已領證件','07-p009');await this.shot('07-saved');await this.undo('07-undone')
 },
 async desktopFromActive({raw=false}={}){
 if(raw)await this.file('06-first');
 await this.undo('06-undo');
 if(raw)await this.file('06-undone');
 await this.selected('C111');await this.edit(firstNote,'06-again');await this.shot('06-redone');
 if(raw)await this.file('06-redone');
 await this.query('C109','07-query');await this.openRow('C109');await this.edit('已領證件','07-p009');await this.shot('07-saved');if(raw)await this.file('07-saved');
 await this.undo('07-undone');if(raw)await this.file('07-undone');
 await this.query('','08-clear');await this.choose('status',2,'08-filter');await this.file('08-list','csv');if(raw)await this.file('08-data');
 await this.choose('status',0,'09-all');await this.openRow('C111');await this.shot('09-selected');await this.reopen('09');return this.file('09-handoff')
 },
 async mobileFromActive(){
 await this.undo('06-undo');
 await this.selected('C111');await this.edit(firstNote,'06-again');await this.shot('06-redone');
 await this.saveThenUndo109();await this.reopen('07');await this.file('07-reopened')
 },
 async receivePhone(file,raw=false){
 await this.openImport(file);await this.shot('10-received-first',0);
 await this.selected('C111');await this.shot('10-reader');
 await this.edit(returnNote,'10-correct');await this.shot('10-saved');
 if(raw)await this.file('10-saved');
 await this.query('C114','11-query');await this.openRow('C114');await this.shot('11-reader');
 await this.edit('補發票卡','11-p014');await this.shot('11-saved');
 if(raw)await this.file('11-saved');
 await this.undo('11-undone');
 return this.file('11-return')
 },
 async returnDesk(file,tag='12',next=true){
 await this.openImport(file);await this.shot(tag+'-received-first',0);
 await this.file(tag+'-complete');await this.file(tag+'-list','csv');
 if(next){
 await this.openRow('C114');await this.edit('補發票卡',tag+'-ordinary');await this.shot(tag+'-next');await this.file(tag+'-next')
 }
 },
 async originalHandoff(file){
 await this.openImport(file);await this.shot('09-received-first',0);await this.file('09-complete');await this.file('09-list','csv');
 await this.openRow('C109');await this.edit('已領證件','09-original');await this.undo('09-original-undo');await this.file('09-original-undo')
 }
});
module.exports={Work,originalNote,firstNote,returnNote,serve,stable,write,now,aria,names,sizes,data,home,sample,fs,path};
