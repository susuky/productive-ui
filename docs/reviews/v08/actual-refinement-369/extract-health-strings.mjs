import fs from 'node:fs';import {createRequire} from 'node:module';import path from 'node:path';import {pathToFileURL} from 'node:url';
const root=path.resolve(process.argv[2]);const ts=createRequire(path.join(root,'atlas-source/package.json'))('typescript');
const file=path.join(root,'atlas-source/apps/web/src/pages/Wellness.tsx'),source=fs.readFileSync(file,'utf8'),sf=ts.createSourceFile(file,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const pack=(await import(pathToFileURL(path.join(root,'atlas-source/apps/web/src/lib/translations/en-pack.ts')))).enPack;
const tables={...pack.en,...pack.enNutrition,...pack.enRuntime,...pack.enCoverage};const values=new Set();
function visit(n){if((ts.isStringLiteral(n)||n.kind===ts.SyntaxKind.JsxText)&&/[\u3400-\u9fff]/.test(n.text))values.add(n.text.trim());ts.forEachChild(n,visit);}visit(sf);
console.log(JSON.stringify({all:[...values],missing:[...values].filter(x=>!tables[x])},null,2));
