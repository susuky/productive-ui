const {main,setup,boot,snap,saved}=require('./browse.cjs')
main(async b=>{let {page,click,observe}=await setup(b)
await boot(page,'?view=conditions');await page.locator('#prepare-task option').first().waitFor({state:'attached'})
for(let [task,arm] of [['sixth-graph-notes','productive-ui'],['sixth-label-sheet','abe-ui-ux']]){
await click('#conditions-tab')
await page.selectOption('#prepare-task',task);await page.selectOption('#prepare-arm',arm);console.log('run',page.url(),await page.innerText('#prepare-command'),await page.innerText('#evaluate-command'))
await click('#runs-tab');let sel=page.locator('#run-select')
console.log('results',page.url(),await sel.evaluate(e=>[e.value,e.selectedOptions[0]?.textContent,[...e.options].filter(o=>/graph|sixth/i.test(o.textContent)).map(o=>o.textContent).slice(-33),e.parentElement.parentElement.innerText.slice(0,220)]))
console.log('links',await page.evaluate(()=>[...document.querySelectorAll('a')].filter(e=>e.offsetWidth&&/Run this|Prepare|No result|Task prompt|Evaluation method|Raw observations|Open isolated preview/i.test(e.innerText)).map(e=>[e.id,e.innerText,e.getAttribute('href')]).slice(-8)))
await click('#blind-tab');console.log('blind',page.url(),await page.inputValue('#blind-task'),await page.evaluate(()=>[...document.querySelectorAll('img')].filter(e=>e.getClientRects().length).slice(0,2).map(e=>e.src)))
}
})
