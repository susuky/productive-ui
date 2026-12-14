import {lab} from './lab.mjs'
await lab(async(root,make)=>{
 for (const [w,h,ext] of [[1440,900,'sqlite'], [320,480,'sql']]){
 const {p,c,go,snap,metrics}=await make(w,h);
 await p.goto(root+'input/product/#fixtures/workshop.'+ext)
 await p.locator('#result td').first().waitFor()
 console.log(await metrics(),ext,await p.locator('#editor').innerText(),await p.locator('#result').innerText())
 await snap('original-'+w)
 await go('#show-tables');await go('[data-arg="people"]');console.log(await p.locator('#status').innerText(),await p.locator('#result').innerText())
 await p.locator('#editor').fill('SELECT name, email FROM people ORDER BY person_id;')
 if(w===1440)await p.keyboard.press('Control+Enter');else await go('#execute')
 console.log(await p.locator('#status').innerText(),await p.locator('#result').innerText())
 await c.close()
 }
})
