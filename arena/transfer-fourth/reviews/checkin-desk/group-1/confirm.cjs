const lib=require('./workflow.cjs');const {Work}=lib;
const oldUndo=Work.prototype.undo;
Work.prototype.undo=async function(tag){
 await oldUndo.call(this,tag+'-pressed');
 if(await this.btn(/^確認復原/).isVisible()){
 this.rec('adapter',{tag,action:'復原對話框中點選「確認復原」'});
 await this.click(/^確認復原/)
 }
 await this.shot(tag)
};
module.exports=lib;
