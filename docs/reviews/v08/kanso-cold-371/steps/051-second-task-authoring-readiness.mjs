
const dir=path.join(root,'docs/reviews/v08/kanso-cold-371/steps');
const names=fs.readdirSync(dir);
const selected=names.find(n=>n.startsWith('024-'));
return {taskOneStep:fs.readFileSync(path.join(dir,selected),'utf8'),ui:await page.locator('body').innerText()};
