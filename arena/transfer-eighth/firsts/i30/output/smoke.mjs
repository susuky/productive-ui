import {lab} from './lab.mjs'
await lab(async(root,make)=>{
 for (const [w,h,ext] of [[1440,900,'sqlite'], [390,640,'sql'], [320,480,'sqlite']]){
 const {p,c,go,snap,metrics}=await make(w,h);
 await p.goto(root+'site/#fixtures/workshop.'+ext)
 await p.waitForSelector('.grid:not([inert])')
 console.log(await metrics(),ext,await p.locator('body').innerText())
 await snap('smoke-'+w)
 await go('#save-query')
 await p.locator('#query-name').fill('People by name')
 await p.locator('#query-note').fill('Which Alex Lin?\nCompare email addresses')
 await snap('form-'+w)
 await go('#submit-query')
 await p.locator('#editor').fill("SELECT name, email\nFROM people ORDER BY person_id;")
 await go('#execute')
 console.log(await metrics(),await p.locator('#status').innerText(),await p.locator('#result').innerText())
 await snap('result-'+w)
 await p.reload()
 await p.waitForSelector('.grid:not([inert])')
 console.log('RELOAD',await p.locator('#editor').innerText())
 await c.close()
 }
})
