module.exports=function(s){
 const {mobile,btn,txt,role,tap,key,put,choose,load,save}=s;
 const sheet=async()=>{if(mobile&&await btn("Cue sheet").isVisible())await tap("Cue sheet")};
 const desk=async()=>{if(mobile&&await btn("Call desk").isVisible())await tap("Call desk")};
 const editor=async id=>{await sheet();await tap(role('article',new RegExp(id)).getByRole('button',{name:/Edit or move/}))};
 const go=()=>tap('GO');
 const files=async()=>{if(mobile)await tap('Files')};
 const importFile=async name=>{await files();await load(/Open JSON/,name)};
 const download=async(type,name)=>{await files();const d=await save(type==='json'?/Download JSON/:/Export CSV/,name);if(await btn(/Close/).isVisible())await tap(/Close/);return d};
 const edit=async(id,values)=>{await editor(id);for(const [field,val] of Object.entries(values))await put(role('textbox',field),val);await tap('Save changes')};
 const move8=async()=>{await editor('C-008');let l=role('combobox','Move to position');if(mobile)await tap(l);await choose(l,{label:'06 · Before LX 3'});await tap('Save changes')};
 const next6=async()=>{await sheet();await tap('Set LX 3 as next');await desk()};
 return {go,importFile,download,edit,move8,next6,sheet,editor,desk}
}
