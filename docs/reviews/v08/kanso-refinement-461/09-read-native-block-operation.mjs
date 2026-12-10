export default async function(s){
 const file=s.path.join(s.source,'node_modules/@blocknote/core/dist/getDefaultSlashMenuItems-DfDOr807.js');
 const text=await s.fs.readFile(file,'utf8');
 await s.fs.writeFile(s.path.join(s.evidence,'09-upstream-native-block-code.txt'),text);
 return{text:text.slice(0,11000),tail:text.slice(-1000)};
}