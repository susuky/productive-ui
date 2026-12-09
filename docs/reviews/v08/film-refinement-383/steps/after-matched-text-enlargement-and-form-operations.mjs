
g.input=JSON.parse(fs.readFileSync(A+'/inputs/complete-native-375.json','utf8'));g.original=JSON.parse(fs.readFileSync(A+'/inputs/original-complete-native-351.json','utf8'));
g.diff=(a,b,p='$',out=[])=>{if(a===b)return out;if(a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b)){out.push({path:p,before:a,after:b});return out}for(const k of new Set([...Object.keys(a),...Object.keys(b)]))g.diff(a[k],b[k],p+'.'+k,out);return out};
fs.writeFileSync(E+'/initial-matched-full-data.json',JSON.stringify({before:g.diff(g.input,g.initialBefore),after:g.diff(g.input,g.initialAfter),beforeAfter:g.diff(g.initialBefore,g.initialAfter),media:g.input.files.map(f=>({id:f.id,name:f.name,bytes:Buffer.from(f.data.split(',')[1],'base64').length,beforeEqual:Buffer.from(f.data.split(',')[1],'base64').equals(Buffer.from(g.initialBefore.files.find(x=>x.id===f.id).data.split(',')[1],'base64')),afterEqual:Buffer.from(f.data.split(',')[1],'base64').equals(Buffer.from(g.initialAfter.files.find(x=>x.id===f.id).data.split(',')[1],'base64'))}))},null,2));
g.layoutResults=[];g.formOperations=[];
for(const width of [1440,390,320]){
 await g.page.setViewportSize({width,height:1000});await g.page.reload();await g.page.waitForTimeout(450);const b=await g.measure('after-'+width+'-normal');await g.page.screenshot({path:E+'/after-'+width+'-normal.jpg',quality:86,fullPage:true});
 for(const mode of ['root','body']){
  await g.textScale(mode,b);const a=await g.measure('after-'+width+'-'+mode+'200');await g.page.screenshot({path:E+'/after-'+width+'-'+mode+'200.jpg',quality:86,fullPage:true});
  const ratios=a.elements.filter(x=>x.rendered&&x.text).map(x=>({text:x.text,ratio:x.fontSize/b.elements[x.index].fontSize}));
  g.layoutResults.push({width,mode,minRatio:Math.min(...ratios.map(x=>x.ratio)),maxRatio:Math.max(...ratios.map(x=>x.ratio)),documentWidth:a.documentWidth,ratios});
  await g.page.reload();await g.page.waitForTimeout(400);
  await g.page.getByRole('button',{name:'編輯工作單',exact:true}).click();const fb=await g.measure('after-form-'+width+'-'+mode+'-baseline');await g.textScale(mode,fb);const fa=await g.measure('after-form-'+width+'-'+mode+'200');await g.page.screenshot({path:E+'/after-form-'+width+'-'+mode+'200.jpg',quality:86});
  const field=g.page.getByRole('textbox',{name:'這卷的要求',exact:true}),original=await field.inputValue();await field.focus();await field.press('Control+End');await field.pressSequentially(' [383 resize check]',{delay:15});await field.press('Control+z');const undone=await field.inputValue();await field.press('Control+Shift+z');const redone=await field.inputValue();await field.press('Control+z');const final=await field.inputValue();if(final!==original)throw Error('Native text Undo did not return full original value');
  await g.page.getByRole('button',{name:'儲存工作單',exact:true}).click();await g.page.getByRole('dialog').waitFor({state:'hidden'});
  g.formOperations.push({width,mode,original,undone,redone,final,formTextRatios:fa.elements.filter(x=>x.rendered&&x.text&&fb.elements[x.index]).map(x=>({text:x.text,ratio:x.fontSize/fb.elements[x.index].fontSize})),savedUnchanged:true});
  await g.page.reload();await g.page.waitForTimeout(400);
 }
}
fs.writeFileSync(E+'/after-layout-summary.json',JSON.stringify(g.layoutResults,null,2));fs.writeFileSync(E+'/after-text200-actual-form-operations.json',JSON.stringify(g.formOperations,null,2));
await g.page.setViewportSize({width:1440,height:1000});await g.page.reload();await g.page.waitForTimeout(450);await g.page.locator('.history summary').click();await g.page.screenshot({path:E+'/after-original-undo-history.jpg',quality:88,fullPage:true});fs.writeFileSync(E+'/after-original-undo-history.txt',await g.page.locator('.history').innerText());
console.log('AFTER_LAYOUT',g.layoutResults.map(x=>({width:x.width,mode:x.mode,min:x.minRatio,max:x.maxRatio})));console.log('MATCHED_NATIVE',g.diff(g.input,g.initialBefore).length,g.diff(g.input,g.initialAfter).length);
