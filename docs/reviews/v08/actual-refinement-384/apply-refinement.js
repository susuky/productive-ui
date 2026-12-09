
await R.edit('components/ActionMenu.tsx',
"            panel.style.maxWidth = Math.max(44, rightEdge - leftEdge) + 'px';",
"            panel.style.minInlineSize = '0';\n            panel.style.inlineSize = 'max-content';\n            panel.style.maxWidth = Math.max(44, rightEdge - leftEdge) + 'px';");
await R.edit('components/ActionMenu.tsx',
"            panel.style.maxHeight = Math.max(44, opensBelow ? below : above) + 'px';",
"            panel.style.maxHeight = Math.max(44, height <= Math.max(below, above) ? (opensBelow ? below : above) : bottomEdge - topEdge) + 'px';");
await R.edit('components/ActionMenu.tsx',
"        menu.addEventListener('toggle', position);",
"        const resize = new ResizeObserver(schedule);\n        resize.observe(menu.querySelector('summary')!);\n        if (menu.lastElementChild) resize.observe(menu.lastElementChild);\n        menu.addEventListener('toggle', position);");
await R.edit('components/ActionMenu.tsx',
"            cancelAnimationFrame(frame); menu.removeEventListener('toggle', position);",
"            resize.disconnect();\n            cancelAnimationFrame(frame); menu.removeEventListener('toggle', position);");
let training = await R.fs.readFile(R.path.join(R.source,'pages/Training.tsx'),'utf8');
const oldMenu = training.match(/<details className="workout-exercise-actions">[\s\S]*?<\/details>/)?.[0];
if (!oldMenu) throw Error('Exercise menu not found');
const newMenu = oldMenu.replace(/<details className="workout-exercise-actions">\s*<summary aria-label={(.*?)}><Icon name="more" size={22}\/><\/summary>/,
'<ActionMenu className="workout-exercise-actions" label={$1}>').replace('</details>','</ActionMenu>');
if (newMenu === oldMenu) throw Error('Menu replacement did not match');
if (!training.includes("import { ActionMenu }")) training = "import { ActionMenu } from '../components/ActionMenu.tsx';\n" + training;
await R.fs.writeFile(R.path.join(R.source,'pages/Training.tsx'),training.replace(oldMenu,newMenu));
await R.fs.appendFile(R.path.join(R.source,'components/TrainingComposition.css'),
'\n/* ActionMenu measures the visible viewport; labels keep their enlarged text. */\n.workout-exercise-menu > .btn { white-space:normal; overflow-wrap:normal; word-break:normal; }\n');
await R.fs.appendFile(R.path.join(R.source,'components/TrainingIdentity.css'),
'\n/* Plans is a direct text link, with no leading icon column. */\nhtml body .app-shell .sidebar .sidebar-review-summary > a { display:flex; align-items:center; min-inline-size:min-content; white-space:nowrap; }\n');
await R.fs.appendFile(R.path.join(R.source,'components/Chart.css'),
'\n@media (max-width:600px) {\n .chart-inspection-row { display:grid; grid-template-columns:14px minmax(0,1fr) auto; gap:2px 7px; padding-block:4px; }\n .chart-inspection-name { grid-column:2 / -1; overflow-wrap:normal; word-break:normal; }\n .chart-inspection-row strong { grid-column:2; white-space:normal; overflow-wrap:normal; }\n .chart-inspection-row .chart-record-action { grid-column:3; grid-row:2; }\n}\n');
const additions=JSON.parse(await R.fs.readFile(R.path.join(R.docs,'japanese-health-additions.json'),'utf8'));
const entries=Object.entries(additions).map(([k,v])=>'    '+JSON.stringify(k)+': '+JSON.stringify(v)+',').join('\n');
await R.edit('lib/translations/coverage.ts','export const jaCoverage: Record<string, string> = {','export const jaCoverage: Record<string, string> = {\n'+entries);
const missing=JSON.parse(await R.fs.readFile(R.path.join(R.ev,'japanese-health-missing-source-keys.json'),'utf8'));
const uncovered=[...new Set(missing.map(x=>x.key))].filter(k=>!Object.hasOwn(additions,k));
if (uncovered.length) throw Error('Missing translations '+uncovered.join(', '));
return {changed:['ActionMenu.tsx','Training.tsx','TrainingComposition.css','TrainingIdentity.css','Chart.css','coverage.ts'],japaneseKeys:Object.keys(additions).length};
