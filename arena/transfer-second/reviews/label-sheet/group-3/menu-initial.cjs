const {fs,products,sizes,run,open,snap}=require('./harness.cjs')
async function menu(o){let {p,a,mobile}=o
 if(mobile)await p.getByText(['Q21','Q25'].includes(a)?/Open studio/:/^Project$/).first().tap()
 else{let match=false
  for(let i=0;i<50;i++){
   await p.keyboard.press('Tab')
   if(await p.locator(':focus').count()&&/Project|Open studio/.test(await p.locator(':focus').innerText())){await p.keyboard.press('Enter');match=true;break}
  }
  if(!match)throw Error('無法以鍵盤開啟專案')
 }
 await p.waitForTimeout(150)
}
module.exports={menu}
if(require.main===module)run(async b=>{for(let a of products){let o={a,...await open(b,a,sizes[0])}, {p,c}=o;try{await menu(o);await snap(p,'preview/'+a+'-menu');console.log(a,(await p.locator('body').ariaSnapshot()).split('main:')[0])}catch(e){console.log(a,e.message)}finally{await c.close()}}})
