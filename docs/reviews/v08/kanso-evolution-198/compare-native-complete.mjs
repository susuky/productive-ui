import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";
import { isDeepStrictEqual } from "node:util";
const require=createRequire("/home/nvidia/ping/kanso/package.json");
const {unzipSync}=require("fflate"),Y=require("yjs");
const [beforePath,afterPath,outputPath]=process.argv.slice(2);
if(!beforePath||!afterPath||!outputPath)throw new Error("Expected before ZIP, after ZIP and output prefix");
const root="/home/nvidia/ping/productive-ui/";
for(const path of [beforePath,afterPath,outputPath])if(!resolve(path).startsWith(root))throw new Error("Expected own project paths");
mkdirSync(dirname(outputPath),{recursive:true});
const read=path=>{const bytes=readFileSync(path),entries=unzipSync(bytes),manifest=JSON.parse(Buffer.from(entries["workspace.json"]).toString("utf8"));return{bytes,entries,manifest};};
const before=read(beforePath),after=read(afterPath);
function differences(a,b,path="$",result=[]){
 if(isDeepStrictEqual(a,b))return result;
 if(Array.isArray(a)&&Array.isArray(b)){
  if(a.length!==b.length)result.push({path:path+".length",before:a.length,after:b.length});
  for(let i=0;i<Math.max(a.length,b.length);i++)differences(a[i],b[i],path+"["+i+"]",result);
 }else if(a&&b&&typeof a==="object"&&typeof b==="object"&&!Array.isArray(a)&&!Array.isArray(b)){
  for(const key of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[key],b[key],path+"."+key,result);
 }else result.push({path,before:a===undefined?{absent:true}:a,after:b===undefined?{absent:true}:b});
 return result;
}
function tree(value){
 if(value instanceof Y.XmlElement)return{kind:"XmlElement",name:value.nodeName,attributes:value.getAttributes(),children:value.toArray().map(tree)};
 if(value instanceof Y.XmlText)return{kind:"XmlText",delta:value.toDelta().map(tree)};
 if(value instanceof Y.XmlFragment)return{kind:"XmlFragment",children:value.toArray().map(tree)};
 if(value instanceof Y.Text)return{kind:"Text",delta:value.toDelta().map(tree)};
 if(value instanceof Y.Map)return{kind:"Map",entries:Object.fromEntries([...value.entries()].map(([k,v])=>[k,tree(v)]))};
 if(value instanceof Y.Array)return{kind:"Array",items:value.toArray().map(tree)};
 if(value instanceof Y.AbstractType)throw new Error("Unresolved Yjs shared type");
 if(value instanceof Uint8Array)return{kind:"Bytes",bytes:[...value]};
 if(Array.isArray(value))return value.map(tree);
 if(value&&typeof value==="object")return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,tree(v)]));
 return value;
}
function decode(data){
 const docs={};
 for(const [path,bytes]of Object.entries(data.entries)){
  if(!/^(documents|versions)\/.*\.bin$/.test(path))continue;
  const id=path.slice(path.indexOf("/")+1,-4);
  const version=path.startsWith("versions/")?data.manifest.versions?.find(item=>item.id===id):null;
  const note=data.manifest.notes.find(item=>item.id===(version?.note_id||id));
  if(!note)throw new Error("Native document has no note: "+path);
  const doc=new Y.Doc();
  if(note.kind==="document"){doc.getXmlFragment("document");doc.getMap("documentConflicts");}
  else if(note.kind==="markdown")doc.getText("markdown");
  else if(note.kind==="canvas"){doc.getMap("canvasElements");doc.getMap("canvasFiles");doc.getMap("canvasMeta");}
  else if(note.kind==="database"){doc.getArray("databaseProperties");doc.getArray("databaseViews");doc.getMap("databaseRows");doc.getMap("databaseMeta");}
  else if(note.kind==="html"){doc.getMap("htmlFiles");doc.getMap("htmlMeta");}
  Y.applyUpdate(doc,bytes);
  const shared={};
  for(const [key,value]of doc.share){
   let known=value;
   if(value.constructor===Y.AbstractType){
    if(value._map.size)known=doc.getMap(key);
    else if(!value._start)known=doc.getMap(key);
    else throw new Error("Unresolved non-map Yjs share "+path+":"+key);
   }
   shared[key]=tree(known);
  }
  docs[path]={kind:note.kind,shared};
  doc.destroy();
 }
 return docs;
}
const decodedBefore=decode(before),decodedAfter=decode(after);
writeFileSync(outputPath+"-decoded-before.json",JSON.stringify(decodedBefore,null,2)+"\n");
writeFileSync(outputPath+"-decoded-after.json",JSON.stringify(decodedAfter,null,2)+"\n");
const attachments=[];
const remap=new Map();
for(const file of before.manifest.attachments||[]){
 const target=after.manifest.attachments?.find(item=>item.id===file.id);
 const a=before.entries["attachments/"+file.path],b=target&&after.entries["attachments/"+target.path];
 if(target)remap.set("attachments/"+file.path,"attachments/"+target.path);
 attachments.push({id:file.id,name:file.name,beforePath:file.path,afterPath:target?.path||null,
  beforeBytes:a?.length??null,afterBytes:b?.length??null,bytesExact:!!a&&!!b&&Buffer.from(a).equals(Buffer.from(b)),
  completeMetadataDifferences:target?differences(file,target):[{path:"$",before:file,after:{absent:true}}]});
}
const captures=[];
for(const draft of before.manifest.captureDrafts||[]){
 const target=after.manifest.captureDrafts?.find(item=>item.key===draft.key);
 captures.push({key:draft.key,completeObjectDifferences:target?differences(draft,target):[{path:"$",before:draft,after:{absent:true}}],
  files:(draft.files||[]).map((file,index)=>{
   const other=target?.files?.[index],a=before.entries[file.path],b=other&&after.entries[other.path];
   return{index,name:file.name,beforePath:file.path,afterPath:other?.path,beforeBytes:a?.length,afterBytes:b?.length,bytesExact:!!a&&!!b&&Buffer.from(a).equals(Buffer.from(b))};
  })});
}
const nativeBinaries=[];
for(const [path,value]of Object.entries(decodedBefore)){
 const a=before.entries[path],b=after.entries[path],target=decodedAfter[path];
 nativeBinaries.push({path,beforeBytes:a.length,afterBytes:b?.length??null,bytesExact:!!b&&Buffer.from(a).equals(Buffer.from(b)),
  entireDecodedObjectEqual:!!target&&isDeepStrictEqual(value,target),completeDecodedDifferences:target?differences(value,target):[{path:"$",before:value,after:{absent:true}}]});
}
const namedEntries=[];
for(const [path,a]of Object.entries(before.entries)){
 if(path==="workspace.json"||/^(documents|versions|attachments|capture-drafts)\//.test(path))continue;
 const b=after.entries[path];
 const exact=!!b&&Buffer.from(a).equals(Buffer.from(b));
 let text=Buffer.from(a).toString("utf8");
 if(path.endsWith(".md"))for(const [oldPath,newPath]of remap)text=text.split(oldPath).join(newPath);
 namedEntries.push({path,beforeBytes:a.length,afterBytes:b?.length??null,bytesExact:exact,
  equalAfterExplicitAttachmentDeliveryPathMapping:!!b&&Buffer.from(text).equals(Buffer.from(b))});
}
const counts=data=>Object.fromEntries(Object.entries(data.manifest).map(([key,value])=>[key,Array.isArray(value)?value.length:value&&typeof value==="object"?Object.keys(value).length:typeof value]));
const identityKeys=["workspaces","notebooks","notes","links","versions","attachments"];
const identities=identityKeys.map(key=>({collection:key,before:(before.manifest[key]||[]).map(item=>item.id),after:(after.manifest[key]||[]).map(item=>item.id),
 exactOrder:isDeepStrictEqual((before.manifest[key]||[]).map(item=>item.id),(after.manifest[key]||[]).map(item=>item.id))}));
const result={at:new Date().toISOString(),before:beforePath,after:afterPath,completeParsing:true,
 beforeZIPBytes:before.bytes.length,afterZIPBytes:after.bytes.length,wholeZIPBytesExact:before.bytes.equals(after.bytes),
 beforeCounts:counts(before),afterCounts:counts(after),identities,completeManifestDifferences:differences(before.manifest,after.manifest),
 originalAttachments:attachments,captureDrafts:captures,nativeBinaries,otherEntries:namedEntries,
 entryOrders:{before:Object.keys(before.entries),after:Object.keys(after.entries)},
 explicitAttachmentDeliveryPaths:[...remap].map(([before,after])=>({before,after}))};
writeFileSync(outputPath+".json",JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify({completeParsing:true,manifestDifferences:result.completeManifestDifferences.length,
 originalMediaBytesExact:attachments.every(file=>file.bytesExact),pendingCaptureBytesExact:captures.every(item=>item.files.every(file=>file.bytesExact)),
 entireDecodedNativeObjectsEqual:nativeBinaries.every(item=>item.entireDecodedObjectEqual),output:outputPath+".json"}));
