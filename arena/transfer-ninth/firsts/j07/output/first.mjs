import {run,desktop,phone,tiny,shot} from './testkit.mjs'
await run(async open=>{for(const [name,dims] of Object.entries({desktop,phone,tiny})){
const p=await open(dims);await p.locator('#row-5').waitFor();await shot(p,'v1-'+name);
console.log(await p.locator('#stats').innerText(),await p.locator('#inventory').innerText())
await p.locator('#row-1 [data-act=more]').click(); await shot(p,'v1-'+name+'-active');
}})
