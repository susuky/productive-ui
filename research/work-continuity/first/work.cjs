module.exports=async(g,{page,apps,url,file,src,read,write,log,snap,ui,btn,txt,click,hit,key,download,put,pdf,body,assert,sleep,base,E,fs,p,cp,w,mark})=>{
const a=g.a,id=s=>g.locator("#"+s),tap=s=>click(g,id(s))
const records=await g.locator('a').evaluateAll(nodes=>nodes.filter(n=>n.innerText.includes('Open app')||n.innerText.includes('Get the skill')).map(n=>[n.innerText.split('\n')[0],n.pathname+n.search]));mark('links',records)
for(let p of apps.filter(x=>x!=='work')){let match=records.find(([n,r])=>r===url(p));assert(match);const response=await g.request.get(base+match[1]);assert.equal(response.status(),200)}
await id('project-search').fill('totally-absent-phrase');await snap(g,'empty');await id('project-search').fill('Stillwork');await snap(g,'stillwork');let menu=g.locator('summary[aria-label*="Stillwork"]');w===1440?await key(g,menu):await click(g,menu);await snap(g,'files');mark('files',await body(g));let link=g.locator('a[href*="/install/"]').first();await click(g,link);await g.waitForTimeout(300);await snap(g,'installation');mark('install',g.url())

}
