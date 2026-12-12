const {session, sleep, fs,path}=require('./fixture.cjs')
session(async ({browser,url})=>{
const page=await browser.newPage({viewport:{width:1440,height:900}})
await page.goto(url)
async function capture(tag){
  await sleep(300)
  const snapshot=await page.locator('body').ariaSnapshot()
  fs.writeFileSync(path.join(__dirname,tag+'.txt'),snapshot)
  console.log(tag,snapshot)
  console.log(await page.locator('input, video, textarea, [contenteditable=true]').evaluateAll(e=>e.map(n=>[n.tagName,n.type,n.id,n.accept,n.getAttribute('aria-label')])))
}
await capture('entry')
await page.getByRole('button',{name:/Try Sundown/}).first().click({timeout:3000})
await capture('demo')
await page.getByRole('button',{name:'Files'}).first().click({timeout:3000})
await capture('files')
await page.goto(url+'playback.html')
await capture('playback')
}).catch(e=>{console.error(e); process.exitCode=1})
