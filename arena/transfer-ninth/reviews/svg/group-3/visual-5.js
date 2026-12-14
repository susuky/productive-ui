function R(name,role='button'){return page.getByRole(role,{name,exact:typeof name==='string'}).first()}
async function activate(loc,m='Enter'){if(mob){log('tap',await loc.ariaSnapshot());await loc.tap()}else{let i=0;while(!(await loc.evaluate(e=>e===document.activeElement))&&i++<36){await key('Tab');await page.waitForTimeout(18)}if(i>36)throw Error('tab cycle '+await loc.ariaSnapshot());await key(m)}await wait(390)}
const btn=name=>activate(R(name)),aria=async()=>console.log((await page.locator('body').ariaSnapshot()).slice(0,2000));
await btn('SVG preview');await capture(2,'extended、none，切換至 SVG 預覽。');await aria(); await btn(/characters: extended/);await aria();await key('Escape')
