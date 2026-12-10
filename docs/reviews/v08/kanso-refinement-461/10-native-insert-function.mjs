export default async function(s){
 const text=await s.fs.readFile(s.path.join(s.evidence,'09-upstream-native-block-code.txt'),'utf8');
 const at=text.indexOf('// src/extensions/SuggestionMenu/getDefaultSlashMenuItems.ts');
 const excerpt=at<0?'not in shared chunk':text.slice(at,at+6500);
 await s.record('10-native-insert-function.json',{at,excerpt});return{at,excerpt};
}