const run=require('./launch.cjs'),fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const results=[];
run(async open=>{
  for(const [width,height] of [[1440,900],[390,640],[320,480]]){
    const {page,context,mobile,errors}=await open(width,height);
    const act=s=>mobile?page.locator(s).tap():page.locator(s).click();
    for(const name of ['front','spare']){
      if(name==='spare')await act('#pages button:last-child');
      if(name==='front')await page.locator('input[name="x"]').fill('35');
      const [down]=await Promise.all([page.waitForEvent('download'),act('#download')]);
      const svg=fs.readFileSync(await down.path(),'utf8');
      await page.evaluate(()=>window.addEventListener('beforeprint',()=>window.printEvents=(window.printEvents||0)+1,{once:true}));
      const path='output/'+width+'-print-'+name;
      await page.pdf({path:path+'.pdf',preferCSSPageSize:true,printBackground:true});
      assert.ok(await page.evaluate(()=>window.printEvents>0));
      await page.emulateMedia({media:'print'});
      const test=await page.evaluate(original=>{
        const output=document.querySelector('#output svg');
        const {x,y,width,height}=output.getBoundingClientRect();
        return {x,y,width,height,display:getComputedStyle(output.parentNode).display,same:new XMLSerializer().serializeToString(output)===original,
          visible:[...document.body.children].filter(n=>getComputedStyle(n).display!=='none').map(n=>n.id),
          stickers:output.querySelectorAll(':scope>g').length,contamination:!!output.querySelector('pattern,clipPath,[data-id],[stroke-dasharray]')};
      },svg);
      assert.equal(test.same,true);
      assert.equal(test.display,'block');
      assert.deepEqual(test.visible,['output']);
      assert.ok(Math.abs(test.width*25.4/96-210)<.01&&Math.abs(test.height*25.4/96-297)<.01);
      assert.equal(test.stickers,name==='front'?9:5);
      assert.equal(test.contamination,false);

      const info=execFileSync('pdfinfo',[path+'.pdf'],{encoding:'utf8'});
      const content=execFileSync('pdftotext',[path+'.pdf','-'],{encoding:'utf8'});
      console.log(width,name,info.match(/Page size:[^\n]+/)[0],content.replace(/\n+/g,' '));
      assert.match(info,/Pages:\s+1\b/);
      assert.match(info,/Page size:.*A4/);
      assert.match(content,name==='front'?/Print workshop/:/Volunteer/);
      assert.doesNotMatch(content,/Paperform|Find space|Ready to print/);
      execFileSync('pdftoppm',['-r','56','-singlefile','-png',path+'.pdf',path]);
      results.push({width,name,...test,page:info.match(/Page size:[^\n]+/)[0],text:content.trim()});
      await page.emulateMedia({media:null});
    }
    await page.evaluate(()=>window.addEventListener('beforeprint',()=>window.fromButton=true,{once:true}));
    await act('#print');
    assert.equal(await page.evaluate(()=>window.fromButton),true);
    assert.deepEqual(errors,[]);await context.close();
  }
  fs.writeFileSync('output/print-checks.json',JSON.stringify(results,null,2));
});
