module.exports=function(s){
 const {mobile,btn,txt,role,tap,key,put,choose,load,save}=s;
 const sheet=async()=>{if(mobile&&!(await role("searchbox","Search cues").isVisible()))await tap("Cue sheet")};
 const desk=async()=>{if(mobile&&await role("searchbox","Search cues").isVisible())await tap("Calling")};
 const editor=async id=>{await sheet();await tap(new RegExp("Edit .*"+id))};
 const go=()=>tap(/^GO /);
 const files=async()=>{if(mobile)await tap('Files')};
 const importFile=async name=>{await files();await load(/Open JSON/,name);await tap("Open show")};
 const download=async(type,name)=>{if(mobile)await files();else await tap("Export");const d=await save(type==='json'?/Download JSON/:/Export CSV/,name);if(await btn(/^Close( files)?$/).isVisible())await tap(/^Close( files)?$/);return d};
 const edit=async(id,values)=>{await editor(id);for(const [field,val] of Object.entries(values))await put(role('textbox',field),val);await tap('Save changes')};
 const move8=async()=>{await editor('C-008');let l=role('combobox','Move to position');if(mobile)await tap(l);await choose(l,{label:'06 · Before LX 3'});await tap('Save changes')};
 const next6=async()=>{await sheet();await tap('Set next · LX 3');await desk()};
 return {go,importFile,download,edit,move8,next6,sheet,editor,desk}
}
