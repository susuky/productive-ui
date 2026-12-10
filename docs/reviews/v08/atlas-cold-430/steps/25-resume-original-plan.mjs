export default async g=>{
 const p=g.receiver.page;await p.getByRole('button',{name:'Resume draft: Saturday — Mixed C',exact:true}).click();await p.waitForTimeout(200);
 const s=await g.capture('36-receiver-saturday-draft',p);
 const expected=g.originalNative.records.find(r=>r.type==='header').value.planDrafts.find(d=>d.value.fields.name==='Saturday — west room equipment plan').value;
 const comparison={name:expected.fields.name,namePresent:s.state.fields.some(f=>f.value===expected.fields.name),note:expected.fields.note,notePresent:s.state.fields.some(f=>f.value===expected.fields.note),fieldValues:s.state.fields};
 await g.fs.writeFile(g.path.join(g.evidence,'36-receiver-saturday-full-values.json'),JSON.stringify(comparison,null,2));
 return {image:s.image,namePresent:comparison.namePresent,notePresent:comparison.notePresent,headings:await p.getByRole('heading').allTextContents(),buttons:await p.getByRole('button').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')||e.innerText).filter(Boolean)),textareas:s.state.fields.filter(f=>f.tag==='TEXTAREA').map(f=>({label:f.label,chars:f.value.length,fullMatch:f.value===expected.fields.note}))};
};