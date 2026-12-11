import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const [baselineArg,destinationArg]=process.argv.slice(2);
if(!baselineArg||!destinationArg)throw Error("Usage: node prepare-kanso504.mjs <complete Kanso 497 source> <new destination>");
const baseline=path.resolve(baselineArg),destination=path.resolve(destinationArg);
try { await fs.stat(destination); throw Error("Destination already exists; choose a new directory."); } catch(error) { if(error.code!=="ENOENT")throw error; }
const ignored=new Set(["node_modules","dist",".git",".vite-cache","__pycache__"]);
async function files(root,relative=""){
 const out=[];
 for(const entry of await fs.readdir(path.join(root,relative),{withFileTypes:true})){
  if(ignored.has(entry.name)||entry.name.endsWith(".pyc"))continue;
  const file=path.join(relative,entry.name);
  if(entry.isDirectory())out.push(...await files(root,file));
  else if(entry.isFile())out.push(file);
 }
 return out.sort();
}
const originals=await files(baseline);
if(originals.length!==573)throw Error("Expected the complete 573-file frozen Kanso 497 source.");
await fs.mkdir(destination,{recursive:true});
for(const file of originals){
 const target=path.join(destination,file);await fs.mkdir(path.dirname(target),{recursive:true});await fs.copyFile(path.join(baseline,file),target);
}
const here=path.dirname(fileURLToPath(import.meta.url));
const owners=["src/App.tsx","src/lib/useWorkspaceLayout.ts","src/writing-desk.css"];
for(const file of owners)await fs.copyFile(path.join(here,"public/kanso",file),path.join(destination,file));
console.log(JSON.stringify({baseline,destination,sourceFiles:originals.length,appliedOwners:owners,complete:true},null,2));
