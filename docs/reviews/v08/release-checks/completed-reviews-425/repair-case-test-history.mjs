import fs from 'node:fs';
const file='scripts/verify-products.mjs';
let source=fs.readFileSync(file,'utf8');
const oldSelected='  const publication = product.currentPublication?.viewIds.includes(view.id) ? product.currentPublication : product;';
const oldLinks='    const publication = product.currentPublication?.viewIds.includes(lastView.id)\n      ? { ...product, ...product.currentPublication } : product;';
if(!source.includes(oldSelected)||!source.includes(oldLinks))throw new Error('Expected existing test expressions changed; inspect before editing.');
const helper=`function expectedPublication(product, view) {
  for (const publication of [product.currentPublication, ...(product.publicationHistory || [])]) {
    if (publication?.viewIds.includes(view.id)) return { ...product, ...publication };
  }
  return product;
}
`;
source=source.replace('async function selected(page, product, view) {',helper+'async function selected(page, product, view) {');
source=source.replace(oldSelected,'  const publication = expectedPublication(product, view);');
source=source.replace(oldLinks,'    const publication = expectedPublication(product, lastView);');
const retained=`  for (const [id, release, report] of [
    ['atlas', 'actual-refinement-396', '../reviews/v08/actual-refinement-396/README.md'],
    ['kanso', 'skill-cold-400', '../reviews/v08/skill-cold-400/PORTABLE.md']
  ]) {
    const publication = cases.find(product => product.id === id).publicationHistory.find(item => item.release === release);
    assert.equal(publication.report, report, id + ' historical source report');
  }
`;
source=source.replace('try {\n  await mkdir(output, { recursive: true });','try {\n'+retained+'  await mkdir(output, { recursive: true });');
fs.writeFileSync(file,source);
console.log(JSON.stringify({file,changed:'Expected task, verdict and evidence follow each captured publication; original396/400 report paths remain explicit.'}));
