
const docs=path.join(root,'docs/reviews/v08/kanso-cold-371');
const names=fs.readdirSync(docs);
const readJSON=n=>JSON.parse(fs.readFileSync(path.join(docs,n),'utf8'));
const files=fs.readdirSync(state.ev);const failures=files.filter(n=>n.endsWith('-failure.json')).map(n=>({file:n,data:JSON.parse(fs.readFileSync(path.join(state.ev,n),'utf8'))}));
const native=JSON.parse(fs.readFileSync(path.join(state.ev,'native-roundtrip-values-and-bytes.json'),'utf8')).map(r=>({before:r.before,after:r.after,groups:Object.fromEntries(Object.entries(r.groups).map(([k,g])=>[k,{before:g.beforeCount,after:g.afterCount,exactExisting:g.exactExisting,missing:g.missing,changedFields:g.changed.map(x=>({id:x.id,paths:x.differences.map(d=>d.path)}))}])),otherChanged:Object.keys(r.otherDifferences)}));
return {names,criteria:names.filter(n=>n.includes('sealed')).map(n=>({file:n,contents:fs.readFileSync(path.join(docs,n),'utf8')})),failures:failures.map(x=>({file:x.file,name:x.data.name,error:x.data.error,at:x.data.at})),native,screenshots:fs.readdirSync(path.join(state.ev,'screenshots')).filter(n=>/^(010|033|035|036|041|055)/.test(n)),sourceReadDuringReview:'No product source text or other reviewer scores read'};
