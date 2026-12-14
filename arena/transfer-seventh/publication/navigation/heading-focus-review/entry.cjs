const {main,pause,shot,snap,save,brief}=require('./base.cjs');
main(async ({base,setup,browser})=>{
console.log(browser.version(),base);
const {page:p}=await setup(1440);
await p.goto(base);await pause(320);
for(let k=0;k<4;k++){
const s=await snap(p);save('first-'+k,s);await shot(p,'first-'+k);if(!k)brief(s);else console.log(s.focus);
if(s.focus.label.toLowerCase()==='run'){await p.keyboard.press('Enter');await pause(300);const x=await snap(p);save('first-run',x);await shot(p,'first-run');brief(x);break}
await p.keyboard.press('Tab');await pause(100)
}
},'entry')
