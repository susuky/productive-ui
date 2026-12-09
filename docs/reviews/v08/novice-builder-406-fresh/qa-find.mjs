export async function runFindMatrix(s, fs, path) {
  const page = s.page, results = [];
  await page.addScriptTag({ path: path.join(s.root, "node_modules/axe-core/axe.min.js") });
  const query = page.getByRole("searchbox", { name: "在這篇筆記中尋找", exact: true });
  for (const [width, height] of [[1440,1000],[390,844],[320,568],[390,480]]) {
    await page.evaluate(s.measure.restoreText);
    await page.setViewportSize({width,height});
    if (!await query.isVisible()) await page.getByRole("button",{name:"在筆記內尋找",exact:true}).click();
    await query.fill("保養");
    for (const mode of ["normal","root200","fixedRoot200"]) {
      await page.evaluate(s.measure.restoreText);
      const scale = mode === "normal" ? null : await page.evaluate(s.measure.enlargeText,
        mode === "root200" ? 2 : {factor:2,includeRoot:false});
      const name = width + "x" + height + "-" + mode, result = {name,scale};
      try {
        await page.screenshot({path:path.join(s.evidence,"screens","find-"+name+"-initial.jpg"),type:"jpeg",quality:88});
        await page.getByRole("button",{name:"下一處",exact:true}).click();
        result.status = await page.getByRole("search",{name:"在筆記內尋找"}).innerText();
        result.geometry = await page.evaluate(() => {
          const panel=document.querySelector(".document-find-popover"), current=CSS.highlights.get("kanso-note-find-current");
          const box = element => { const r=element.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}; };
          return {viewport:{width:innerWidth,height:innerHeight},rootFont:getComputedStyle(document.documentElement).fontSize,bodyFont:getComputedStyle(document.body).fontSize,
            documentOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth,
            panel:box(panel),controls:Array.from(panel.querySelectorAll("input,button,output")).map(el=>({label:el.getAttribute("aria-label"),font:getComputedStyle(el).fontSize,box:box(el),hit:el.contains(document.elementFromPoint(el.getBoundingClientRect().x+el.getBoundingClientRect().width/2,el.getBoundingClientRect().y+el.getBoundingClientRect().height/2))})),
            match:current?.size ? box(Array.from(current)[0]) : null};
        });
        result.audit = await page.evaluate(s.audit.auditInterface,{root:".document-find-popover"});
        result.axe = await page.evaluate(async()=>{const r=await window.axe.run(".document-find-popover",{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}});return {violations:r.violations,incomplete:r.incomplete};});
        if(scale)result.enlargedAfterInteraction=await page.evaluate(s.measure.observeEnlargedText,name);
        await page.screenshot({path:path.join(s.evidence,"screens","find-"+name+"-operated.jpg"),type:"jpeg",quality:88});
      } catch (error) {
        result.error=String(error);
        await page.screenshot({path:path.join(s.evidence,"screens","find-"+name+"-failure.jpg"),type:"jpeg",quality:88});
      }
      results.push(result);
      fs.writeFileSync(path.join(s.evidence,"find-responsive-matrix.json"),JSON.stringify(results,null,2));
    }
  }
  await page.evaluate(s.measure.restoreText);
  return results.map(r=>({name:r.name,error:r.error,status:r.status,overflow:r.geometry?.documentOverflow,unreachable:r.geometry?.controls.filter(c=>!c.hit).map(c=>c.label),findings:r.audit?.findings,axe:r.axe?.violations.map(v=>v.id)}));
}
