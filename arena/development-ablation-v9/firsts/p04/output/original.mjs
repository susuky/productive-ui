import {run} from './session.mjs'
await run('input/product',async session=>{
for(const [w,h] of [[320,480],[390,640],[1440,900]]){
const {p,snap,act}=await session(w,h)
console.log(new Date(),w);await snap('original')
await p.fill('#search','Jamie');await snap('original-jamie');await act('[data-loan=L-006] .return');await p.waitForSelector('#undo:enabled');await act('#undo');await p.waitForSelector('#undo:disabled')
await act('#newLoan');await p.fill('#find','Jamie');await snap('original-members');await act('.option:has-text("M-007")')
await snap('original-tools');await p.fill('#find','drill');await act('.option:has-text("T-003")');await act('.option:has-text("T-004")');await snap('original-picked')
await act('#review');await p.fill('#note','Garage');await snap('original-review');await act('.remove:first-of-type >> nth=0');await act('#submitLoan');await p.waitForSelector('[data-loan=L-009]');await snap('original-lent');console.log(await p.locator('[data-loan=L-009]').innerText());await act('#undo');await p.waitForSelector('#undo:disabled');await p.close()
}
})
