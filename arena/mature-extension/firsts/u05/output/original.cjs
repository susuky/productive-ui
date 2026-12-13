const {run,shot,paste,download}=require('./run.cjs')
run(async({page})=>{
  const p=await page(1280,720,'input/app/')
  const sample='# Release notes\n\nShipping on Thursday.\nOur first public release.\n'
  await paste(p,sample);await shot(p,'upstream')
  await p.locator('#browsersavebutton').click();await p.locator('button.confirm').click()
  await paste(p,'# Prototype\n');await p.keyboard.press('Control+z')
  console.log('after undo',await p.title())
  await p.reload();await p.locator('#savebutton').click();console.log('browser save',JSON.stringify(await download(p,'#saveas-markdown','upstream.md')))
  const phone=await page(320,480,'input/app/')
  await paste(phone,sample);await shot(phone,'upstream-mobile')
})
