
const run=require("./fixture.cjs")
const fs=require("node:fs"), assert=require("node:assert/strict"),path=require("node:path")
const original=JSON.parse(fs.readFileSync("input/show.json","utf8"))
run(async ({name,touch,p,ctx,launch,snap,press})=>{
 let page=p
 const hit=s=>press(page,s)
 const go=()=>touch?hit("#go"):page.keyboard.press("g")
 const undo=()=>touch?hit("#undo"):page.keyboard.press("Control+z")
 try{
  await hit(".editTop")
  const notes="Waiting for a blackout, house right.\nDo not go until the house is clear.\n\n"+("舞台監督，請先確認。\n".repeat(10))+"Long page note: après."
  await hit("#note");await page.locator('#note').fill(notes)
  await hit("#save")
  assert.equal(await page.locator(".note span").textContent(),notes)
  await go()
  assert.match(await page.locator(".meta").textContent(),/C-002/)
  await undo();assert.equal(await page.locator(".note span").textContent(),notes)
  await undo();assert.equal(await page.locator(".note span").textContent(),original.cues[0].note)
  for(let i=0;i<24;i++)await go()
  assert(await page.locator('#go').isDisabled())
  await page.close();page=await launch(ctx)
  assert(await page.locator('#go').isDisabled())
  for(let i=23;i>=0;i--){
    await undo()
    assert.ok((await page.locator(".meta").textContent()).includes(original.cues[i].id))
    assert.equal(await page.locator("#tallyMobile").textContent(),`${i}/24 called`)
  }
  assert(await page.locator('#undo').isDisabled())
  await hit("#file")
  const [file]=await Promise.all([page.waitForEvent("download"),hit("#download")])
  const out=path.join(__dirname,`reverted-${name}.json`)
  await file.saveAs(out)
  assert.deepEqual(JSON.parse(fs.readFileSync(out,"utf8")),original)
  console.log(name,'long multiline next note, GO & undo, 24 calls then close and reopen, 24 undos and matching original editable JSON passed')
 }catch(e){if(!page.isClosed())await snap(page,'history-failure');throw e}
}).catch(e=>{console.error(e);process.exitCode=1})

