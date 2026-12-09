import fs from 'node:fs';
import path from 'node:path';
const root='/home/nvidia/ping/productive-ui';
const base=path.join(root,'.artifacts/actual-refinement-396/after/atlas-source');
const overlay=path.join(root,'docs/reviews/v08/actual-refinement-404/candidate');
const {default: ts}=await import(path.join(base,'node_modules/typescript/lib/typescript.js'));
const read=file=>{const relative=path.relative(base,file);const candidate=path.join(overlay,relative);return !relative.startsWith('..')&&fs.existsSync(candidate)?fs.readFileSync(candidate,'utf8'):ts.sys.readFile(file)};
const config=ts.readConfigFile(path.join(base,'tsconfig.json'),read);
const parsed=ts.parseJsonConfigFileContent(config.config,ts.sys,base,undefined,path.join(base,'tsconfig.json'));
const host=ts.createCompilerHost(parsed.options);
host.getCurrentDirectory=()=>base;
host.readFile=read;
host.fileExists=file=>{const relative=path.relative(base,file);return !relative.startsWith('..')&&fs.existsSync(path.join(overlay,relative))||ts.sys.fileExists(file)};
host.getSourceFile=(file,languageVersion)=>{const content=read(file);return content===undefined?undefined:ts.createSourceFile(file,content,languageVersion,true)};
const program=ts.createProgram(parsed.fileNames,parsed.options,host);
const diagnostics=ts.getPreEmitDiagnostics(program);
for(const d of diagnostics){const loc=d.file&&d.start!==undefined?d.file.getLineAndCharacterOfPosition(d.start):null;console.log(JSON.stringify({file:d.file?.fileName,line:loc&&loc.line+1,code:d.code,message:ts.flattenDiagnosticMessageText(d.messageText,'\n')}))}
console.log(JSON.stringify({files:parsed.fileNames.length,diagnostics:diagnostics.length}));
process.exitCode=diagnostics.length?1:0;
