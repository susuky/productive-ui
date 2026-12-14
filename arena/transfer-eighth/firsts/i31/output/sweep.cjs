
const run=require("./fixture.cjs")
const fs=require("node:fs"), assert=require("node:assert/strict")
const prefix=process.argv[2]||'v2'
const source=JSON.parse(fs.readFileSync("input/show.json","utf8"))
run(async ({name,width,height,touch,p,ctx,fresh,launch,snap,press})=>{
 const hit=s=>press(p,s)
 const total=async n=>assert.equal(await p.locator('#tallyMobile').textContent(),`${n}/24 called`)
 const metrics=[]
 try{
  if(!touch){
    async function advanceTo(selector){
      for(let i=0;i<20;i++){
        if(await p.locator(selector+':focus').count())return
        await p.keyboard.press("Tab")
      }
      throw Error("Keyboard focus did not reach "+selector)
    }
    await advanceTo(".editTop"); await p.keyboard.press("Enter")
    await advanceTo("#trigger");await p.keyboard.type("g G")
    await advanceTo("#action");await p.keyboard.type("g G")
    await advanceTo("#note");await p.keyboard.type("g G")
    await p.keyboard.press("Escape");await total(0)
    await advanceTo("#query");await p.keyboard.type("g G");await total(0)
    await p.keyboard.press("Escape");await p.keyboard.press("g");await total(1)
    await p.keyboard.press("Control+z");await total(0)
    console.log("Tab-only edit; G ignored in all 4 fields, Escape and Ctrl+Z passed")
  }
  for(const [idx,cue] of source.cues.entries()){
    assert.equal(await p.locator(".banner h2").textContent(),`${cue.department} ${cue.number}`)
    assert.equal(await p.locator("#next .note span").textContent(),cue.note)
    const m=await p.evaluate(()=>{
      const box=s=>document.querySelector(s)?.getBoundingClientRect()
      return {
        vw:innerWidth,vh:innerHeight,
        contentExtra:Math.round(box('#next').bottom-box('.sequence').bottom),
        firstExtra:Math.round((box('.preview')?.bottom || 0)-box('.sequence').bottom),
        overflow:document.querySelector('.sequence').scrollWidth-document.querySelector('.sequence').clientWidth,
        button:Math.floor(box('#go').bottom)
      }
    })
    metrics.push(m)
    assert.equal(m.overflow,0)
    assert(m.button<=height)
    assert(m.contentExtra<=1)
    if(idx===18 && width===320)await snap(p,prefix+'-decimal')
    if(touch)await hit('#go')
    else await p.keyboard.press("g")
    await total(idx+1)
  }
  console.log(name,'all cues and notes displayed, GO stays accessible; greatest overflow for next and first on deck:', Math.max(...metrics.map(x=>x.contentExtra)), Math.max(...metrics.map(x=>x.firstExtra)))
  assert(await p.locator('#go').isDisabled())
  await hit('#undo');await total(23)
  if(touch)await hit('#sheetTab')
  await p.locator('#department').selectOption('FLY')
  assert.equal(await p.locator('.row').count(),4)
  const fly=p.locator('.row').filter({hasText:'C-020'})
  await hit(fly.locator(".editRow"))
  await p.locator('#position').selectOption("1")
  await hit('#note');await p.locator('#note').fill('Moved\nfrom 20')
  await hit('#save')
  assert.equal(await p.locator('.row').first().locator('.cue small').textContent(),'C-020')
  await hit(touch?'#sheetUndo':'#undo')
  assert.equal(await p.locator('.row').last().locator('.cue small').textContent(),'C-020')
  await hit(fly.locator(".editRow"));assert.equal(await p.locator('#note').inputValue(),source.cues[19].note)
  await hit('#editor button[aria-label="Close editor"]')
  await hit('#file');const [chooser]=await Promise.all([p.waitForEvent('filechooser'),hit('#open')]);await chooser.setFiles('input/show.json')
  await hit('#replace button[value="cancel"]');await total(23)
  await hit('#file');const [again]=await Promise.all([p.waitForEvent('filechooser'),hit('#open')]);await again.setFiles('input/show.json')
  await hit('#replace button[value="open"]')
  await p.waitForFunction(()=>document.querySelector('#tallyMobile').textContent==='0/24 called')
  await total(0)
  console.log(name,'department filter, arbitrary move #20 → #1 plus edit and undo, cancel & accept replacement passed')
 }catch(e){console.log(JSON.stringify(metrics));await snap(p,prefix+'-sweep-failure');throw e}
}).catch(e=>{console.error(e);process.exitCode=1})

