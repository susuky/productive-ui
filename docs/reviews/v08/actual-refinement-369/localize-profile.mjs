import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const root=path.resolve(process.argv[2]),src=path.join(root,'atlas-source/apps/web/src');
const ts=createRequire(path.join(root,'atlas-source/package.json'))('typescript');
const file=path.join(src,'components/PhysiologyProfileForm.tsx');
let source=fs.readFileSync(file,'utf8');
const sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX),edits=[];
const keys=new Set();
const localized=text=>{
 const key=text.trim();keys.add(key);const lead=/^\s/.test(text),tail=/\s$/.test(text);
 return (lead?'" " + ':'')+'t('+JSON.stringify(key)+')'+(tail?' + " "':'');
};
function walk(n){
 if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&['c','t','coachText'].includes(n.expression.text))return;
 if(n.kind===ts.SyntaxKind.JsxText&&/[\u3400-\u9fff]/.test(n.text)){
  const cooked=n.text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).join(' ');
  edits.push([n.pos,n.end,'{'+localized(n.text.includes('\n')?cooked:n.text)+'}']);return;
 }
 if(ts.isStringLiteral(n)&&/[\u3400-\u9fff]/.test(n.text)){
  if(ts.isPropertyAssignment(n.parent)&&n.parent.name===n)return;
  const value=localized(n.text);
  edits.push([n.getStart(sf),n.end,ts.isJsxAttribute(n.parent)?'{'+value+'}':'('+value+')']);return;
 }
 ts.forEachChild(n,walk);
}
walk(sf);
for(const[start,end,value]of edits.sort((a,b)=>b[0]-a[0]))source=source.slice(0,start)+value+source.slice(end);
source="import {t} from '../lib/i18n.ts';\n"+source;
source=source.replace("new Intl.NumberFormat('zh-TW'","new Intl.NumberFormat(getPreferences().locale");
source=source.replace("day.replaceAll('-','/')","new Intl.DateTimeFormat(getPreferences().locale,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'))");
source=source.replace(/\{ACTIVITY_LABELS\[type\]\}/g,"{t(ACTIVITY_LABELS[type])}");
fs.writeFileSync(file,source);
console.log(JSON.stringify({file,edits:edits.length,keys:[...keys]}));
