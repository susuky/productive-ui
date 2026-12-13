require('./browser.cjs')(async(page,url,dot)=>{
for (const [w,h] of [[1440,900],[390,670],[320,568],[1024,700]]){
const p=await page(w,h);p.on('console',m=>{if(m.type()==='warning')console.log(m.text())});
await p.goto(url);await p.waitForTimeout(500);
console.log(w,await p.evaluate(()=>[document.querySelector('#error').textContent,document.querySelector('#nodeId').textContent,document.querySelector('#before').innerText,document.querySelector('#percent').textContent]));
await p.screenshot({path:'output/screen'+w+'.png'});await p.close();
}
})
