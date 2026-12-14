module.exports=function(s){
 const {mobile,btn,txt,role,tap,key,put,choose,load,save}=s;
 const sheet=async()=>{if(mobile&&await btn("Cue sheet").isVisible())await tap("Cue sheet")};
 const desk=async()=>{if(mobile&&await btn("Call desk").isVisible())await tap("Call desk")};
 const editor=async id=>{await sheet();await tap(role('list','Running order').getByRole('button',{name:'Edit '+({"C-006":"LX 3","C-008":"LX 3.5"})[id],exact:true}))};
 const go=()=>tap(/^GO( |$)/);
 const files=async()=>{if(mobile)await tap('Files')};
 const importFile=async name=>{await files();await load(/Open JSON/,name)};
 const download=async(type,name)=>{await files();const d=await save(type==='json'?/Download JSON/:/Export CSV/,name);if(await btn(/^Close( files)?$/).isVisible())await tap(/^Close( files)?$/);return d};
 const edit=async(id,values)=>{await editor(id);for(const [field,val] of Object.entries(values))await put(role('textbox',field),val);await tap('Save changes')};
 const move8=async()=>{await editor('C-008');await tap('Move up');await tap('Move up');await tap('Save changes')};
 const next6=async()=>{await sheet();await tap('Set next LX 3');await desk()};
 return {go,importFile,download,edit,move8,next6,sheet,editor,desk}
}
