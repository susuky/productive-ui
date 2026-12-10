export default async function(s){
 const base=s.path.join(s.source,'node_modules/y-prosemirror'),out={};
 for(const name of ['src/plugins/undo-plugin.js','src/plugins/sync-plugin.js','src/y-prosemirror.js']){
  const text=await s.fs.readFile(s.path.join(base,name),'utf8');
  if(name.includes('undo-plugin'))out[name]=text;
  else {const terms=['getRelativeSelection','beforeTransactionSelection'];out[name]=terms.map(term=>{const at=text.indexOf(term);return{term,at,text:at<0?'':text.slice(Math.max(0,at-300),at+1800)};});}
 }
 await s.record('12-native-undo-selection-source.json',out);return out;
}