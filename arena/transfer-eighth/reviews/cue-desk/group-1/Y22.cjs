module.exports=function(s){
 const {mobile,btn,txt,role,tap,key,put,choose,load,save}=s;
 const sheet=async()=>{if(mobile&&await btn("Sheet").isVisible())await tap("Sheet")};
 const editor=async id=>{await sheet();await tap(new RegExp('Edit or move .*'+id))};
 const go=()=>tap(/^GO /);
 const importFile=async name=>{await tap("Files");await load(/Open show JSON/,name)};
 const download=async(type,name)=>{await tap('Files');const d=await save(type==='json'?/Download show JSON/:/Export cue sheet CSV/,name);if(await btn('Close files').isVisible())await tap('Close files');return d};
 const edit=async(id,values)=>{await editor(id);for(const [field,val] of Object.entries(values))await put(role('textbox',field),val);await tap('Save changes')};
 const move8=async()=>{await editor('C-008');await tap('Move up one position');await tap('Move up one position');await tap('Save changes')};
 const next6=async()=>{await sheet();await tap(/Set next C-006/)};
 return {go,importFile,download,edit,move8,next6,sheet,editor}
}
